"""
Claude API Client for Greenbanaanas
Wrapper met caching, rate limiting en error handling
"""

import os
import json
import hashlib
import time
from datetime import datetime, timedelta
from pathlib import Path
from typing import Optional, Dict, Any
import anthropic
from functools import wraps

# === Configuration ===
CACHE_DIR = Path(os.getenv("CLAUDE_CACHE_DIR", "/tmp/claude_cache"))
CACHE_TTL = int(os.getenv("CLAUDE_CACHE_TTL", 3600))  # 1 uur default
DEFAULT_MODEL = os.getenv("CLAUDE_MODEL", "claude-sonnet-4-20250514")
MAX_RETRIES = 3
RATE_LIMIT_REQUESTS = 50  # per minuut
RATE_LIMIT_WINDOW = 60


class RateLimiter:
    """Simple in-memory rate limiter"""
    
    def __init__(self, max_requests: int = RATE_LIMIT_REQUESTS, window: int = RATE_LIMIT_WINDOW):
        self.max_requests = max_requests
        self.window = window
        self.requests = []
    
    def can_proceed(self) -> bool:
        now = time.time()
        # Verwijder oude requests
        self.requests = [r for r in self.requests if r > now - self.window]
        return len(self.requests) < self.max_requests
    
    def record_request(self):
        self.requests.append(time.time())
    
    def wait_time(self) -> float:
        if self.can_proceed():
            return 0
        oldest = min(self.requests)
        return (oldest + self.window) - time.time()


class ClaudeCache:
    """File-based cache voor Claude responses"""
    
    def __init__(self, cache_dir: Path = CACHE_DIR, ttl: int = CACHE_TTL):
        self.cache_dir = cache_dir
        self.ttl = ttl
        self.cache_dir.mkdir(parents=True, exist_ok=True)
    
    def _hash_key(self, key: str) -> str:
        return hashlib.sha256(key.encode()).hexdigest()[:16]
    
    def _cache_path(self, key: str) -> Path:
        return self.cache_dir / f"{self._hash_key(key)}.json"
    
    def get(self, key: str) -> Optional[str]:
        path = self._cache_path(key)
        if not path.exists():
            return None
        
        try:
            data = json.loads(path.read_text())
            if datetime.fromisoformat(data["expires"]) > datetime.now():
                return data["value"]
            # Verlopen, verwijderen
            path.unlink()
        except (json.JSONDecodeError, KeyError):
            path.unlink(missing_ok=True)
        return None
    
    def set(self, key: str, value: str, ttl: Optional[int] = None):
        ttl = ttl or self.ttl
        data = {
            "value": value,
            "expires": (datetime.now() + timedelta(seconds=ttl)).isoformat(),
            "created": datetime.now().isoformat()
        }
        self._cache_path(key).write_text(json.dumps(data))
    
    def clear(self):
        """Verwijder alle cache files"""
        for f in self.cache_dir.glob("*.json"):
            f.unlink()


class ClaudeClient:
    """
    Main Claude API client voor Greenbanaanas
    
    Usage:
        client = ClaudeClient()
        response = client.analyze("Analyze this news article...", context="financial_news")
    """
    
    def __init__(
        self,
        api_key: Optional[str] = None,
        model: str = DEFAULT_MODEL,
        use_cache: bool = True,
        cache_ttl: int = CACHE_TTL
    ):
        self.api_key = api_key or os.getenv("ANTHROPIC_API_KEY")
        if not self.api_key:
            raise ValueError("ANTHROPIC_API_KEY niet gevonden in environment")
        
        self.client = anthropic.Anthropic(api_key=self.api_key)
        self.model = model
        self.use_cache = use_cache
        self.cache = ClaudeCache(ttl=cache_ttl) if use_cache else None
        self.rate_limiter = RateLimiter()
        
        # Stats
        self.stats = {
            "requests": 0,
            "cache_hits": 0,
            "errors": 0
        }
    
    def _build_cache_key(self, prompt: str, system: str, model: str) -> str:
        return f"{model}:{system}:{prompt}"
    
    def _wait_for_rate_limit(self):
        wait = self.rate_limiter.wait_time()
        if wait > 0:
            time.sleep(wait)
    
    def ask(
        self,
        prompt: str,
        system: str = "Je bent een behulpzame assistent.",
        max_tokens: int = 1024,
        temperature: float = 0.7,
        use_cache: Optional[bool] = None,
        cache_ttl: Optional[int] = None
    ) -> str:
        """
        Basis vraag aan Claude
        
        Args:
            prompt: De vraag/input
            system: System prompt
            max_tokens: Max response length
            temperature: Creativiteit (0-1)
            use_cache: Override instance cache setting
            cache_ttl: Override cache TTL
        
        Returns:
            Claude's response text
        """
        should_cache = use_cache if use_cache is not None else self.use_cache
        
        # Check cache
        if should_cache and self.cache:
            cache_key = self._build_cache_key(prompt, system, self.model)
            cached = self.cache.get(cache_key)
            if cached:
                self.stats["cache_hits"] += 1
                return cached
        
        # Rate limiting
        self._wait_for_rate_limit()
        self.rate_limiter.record_request()
        
        # API call met retries
        last_error = None
        for attempt in range(MAX_RETRIES):
            try:
                response = self.client.messages.create(
                    model=self.model,
                    max_tokens=max_tokens,
                    temperature=temperature,
                    system=system,
                    messages=[{"role": "user", "content": prompt}]
                )
                
                result = response.content[0].text
                self.stats["requests"] += 1
                
                # Cache result
                if should_cache and self.cache:
                    self.cache.set(cache_key, result, cache_ttl)
                
                return result
                
            except anthropic.RateLimitError:
                time.sleep(2 ** attempt)  # Exponential backoff
                last_error = "Rate limit exceeded"
            except anthropic.APIError as e:
                last_error = str(e)
                self.stats["errors"] += 1
                if attempt < MAX_RETRIES - 1:
                    time.sleep(1)
        
        raise Exception(f"Claude API failed after {MAX_RETRIES} attempts: {last_error}")
    
    def analyze(
        self,
        content: str,
        context: str = "general",
        output_format: str = "text"
    ) -> Dict[str, Any]:
        """
        Gestructureerde analyse voor financial content
        
        Args:
            content: Te analyseren tekst
            context: Type analyse (financial_news, earnings, social_media)
            output_format: "text" of "json"
        
        Returns:
            Dict met analyse resultaten
        """
        system_prompts = {
            "financial_news": """Je bent een financieel analist. Analyseer het nieuws en geef:
- sentiment_score: -1.0 tot 1.0
- key_entities: bedrijven, personen, assets genoemd
- market_impact: low/medium/high
- summary: 1-2 zinnen
Antwoord in JSON format.""",
            
            "earnings": """Je bent een earnings call analist. Analyseer en geef:
- sentiment_score: -1.0 tot 1.0  
- guidance: positive/neutral/negative
- key_metrics: belangrijke cijfers genoemd
- red_flags: zorgen of waarschuwingen
Antwoord in JSON format.""",
            
            "social_media": """Je bent een social media sentiment analist. Analyseer en geef:
- sentiment_score: -1.0 tot 1.0
- virality_potential: low/medium/high
- key_topics: onderwerpen
- credibility: low/medium/high
Antwoord in JSON format.""",
            
            "general": """Analyseer de gegeven tekst en geef een gestructureerde samenvatting in JSON format."""
        }
        
        system = system_prompts.get(context, system_prompts["general"])
        
        response = self.ask(
            prompt=f"Analyseer het volgende:\n\n{content}",
            system=system,
            temperature=0.3  # Lager voor consistente output
        )
        
        # Parse JSON response
        try:
            # Strip markdown code blocks indien aanwezig
            clean_response = response.strip()
            if clean_response.startswith("```"):
                clean_response = clean_response.split("```")[1]
                if clean_response.startswith("json"):
                    clean_response = clean_response[4:]
            
            result = json.loads(clean_response)
            result["_raw"] = response
            result["_context"] = context
            result["_timestamp"] = datetime.now().isoformat()
            return result
        except json.JSONDecodeError:
            return {
                "error": "Could not parse JSON response",
                "_raw": response,
                "_context": context,
                "_timestamp": datetime.now().isoformat()
            }
    
    def get_stats(self) -> Dict[str, Any]:
        """Return usage statistics"""
        return {
            **self.stats,
            "cache_hit_rate": (
                self.stats["cache_hits"] / max(self.stats["requests"] + self.stats["cache_hits"], 1)
            ) * 100
        }


# === Convenience functions ===

_default_client: Optional[ClaudeClient] = None

def get_client() -> ClaudeClient:
    """Get or create default client instance"""
    global _default_client
    if _default_client is None:
        _default_client = ClaudeClient()
    return _default_client


def ask(prompt: str, **kwargs) -> str:
    """Quick ask using default client"""
    return get_client().ask(prompt, **kwargs)


def analyze(content: str, context: str = "general") -> Dict[str, Any]:
    """Quick analyze using default client"""
    return get_client().analyze(content, context)


# === CLI test ===

if __name__ == "__main__":
    print("Testing Claude Client...")
    
    client = ClaudeClient()
    
    # Simple test
    response = client.ask("Zeg 'Greenbanaanas werkt!' in maximaal 5 woorden.")
    print(f"Response: {response}")
    
    # Analysis test
    test_news = """
    Apple reported Q4 earnings beating expectations with revenue of $89.5 billion.
    CEO Tim Cook highlighted strong iPhone sales in emerging markets.
    """
    
    analysis = client.analyze(test_news, context="financial_news")
    print(f"Analysis: {json.dumps(analysis, indent=2)}")
    
    print(f"Stats: {client.get_stats()}")
