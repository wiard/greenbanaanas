# Genesis Agent #001 · The Wanderer

[Dagboek](https://wiard.github.io/greenbanaanas/wanderer/) · [Paspoort](https://wiard.github.io/greenbanaanas/agents/001.json) · [Stempels](https://wiard.github.io/greenbanaanas/wanderer/log.json)

## Eerste meting

1. Voeg je aparte OpenAI-projectsleutel met eigen limiet als `OPENAI_API_KEY` toe bij [Actions Secrets](https://github.com/wiard/greenbanaanas/settings/secrets/actions). De Ed25519-sleutel staat al in `WANDERER_PRIVATE_KEY`. Overschrijven betekent verlies van de bestaande identiteit.
2. Open [The Wanderer](https://github.com/wiard/greenbanaanas/actions/workflows/wanderer.yml), kies **Run workflow** en selecteer **main**.
3. Controleer of er drie stempels verschijnen en het paspoort de laatste hash bevat. Na de eerste geslaagde meetcommit is dagelijks om 06:17 UTC een meting gepland. Vóór die commit slaat de geplande taak de meting over. Een push publiceert de site zonder netwerkmetingen of AI-aanroep.

Het standaardmodel is `gpt-4.1-mini`. Voor een wissel kun je de Actions-variabele `WANDERER_MODEL` instellen op een model met Chat Completions en Structured Outputs. Iedere stempel bewaart het model uit het API-antwoord. De drie metingen gaan samen met het geheugen in één verzoek. Alleen de laatste ondertekende observatie, vraag, meetwaarde en het aandachtspunt per netwerk gaan mee. Deze teksten worden ook openbaar in het logboek.

## Controle

Gebruik Node.js 24 of hoger. Er zijn geen npm-pakketten nodig. Voer dit uit vanuit de hoofdmap van de repo.

```sh
node --test wanderer/observe.test.mjs
node wanderer/observe.mjs verify
node wanderer/observe.mjs sources
python3 -m http.server 8197 --bind 127.0.0.1 --directory wanderer/site
```

Open [de lokale tijdlijn](http://127.0.0.1:8197/wanderer/). De eerste twee controles werken offline. De derde leest de Bitcoin-blokhoogte via mempool.space, de Ethereum-blokhoogte via eth_blockNumber en het definitieve Solana-slot via getSlot. Geen van deze opdrachten schrijft observaties.

De browser en de Action gebruiken dezelfde controle in `site/wanderer/chain.mjs`. Het eerste veld `previous` bevat 64 nullen. De SHA-256-hash omvat alle gegevens van de stempel behalve `hash` en `signature`, in UTF-8 JSON met gesorteerde sleutels. De Ed25519-handtekening geldt voor `greenbanaanas/001/v1/stamp/` gevolgd door de hex-hash. Het paspoort wordt met het voorvoegsel `greenbanaanas/001/v1/passport/` op dezelfde manier ondertekend, met alleen `signature` weggelaten.

Bewaar voor onafhankelijke vergelijking de openbare sleutel `Ukj8aCC+g1EGCReu+NRSz3ETABWxwuqNi5Dz9oIxHro=` en een eerdere laatste hash. De git-geschiedenis biedt een controlepunt voor wie toegang heeft tot de repo. Een eerder geldig paspoort met bijbehorend logboek kan worden teruggezet. De sleutelhouder kan de reeks opnieuw ondertekenen. Er is geen externe verankering.

Een mislukte bron, een ongeldig modelantwoord of een afwijkend geheugen stopt de meetcommit. Na herstel kan de workflow die dag opnieuw handmatig gestart worden. Een bestaande dag met drie geldige stempels wordt bij herhaling alleen opnieuw gepubliceerd. De planning gebruikt UTC.
