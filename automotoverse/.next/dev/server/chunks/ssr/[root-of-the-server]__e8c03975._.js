module.exports = [
"[externals]/react/jsx-dev-runtime [external] (react/jsx-dev-runtime, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("react/jsx-dev-runtime", () => require("react/jsx-dev-runtime"));

module.exports = mod;
}),
"[project]/automotoverse/pages/index.jsx [ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/react/jsx-dev-runtime [external] (react/jsx-dev-runtime, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/react [external] (react, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$framer$2d$motion__$5b$external$5d$__$28$framer$2d$motion$2c$__esm_import$2c$__$5b$project$5d2f$automotoverse$2f$node_modules$2f$framer$2d$motion$29$__ = __turbopack_context__.i("[externals]/framer-motion [external] (framer-motion, esm_import, [project]/automotoverse/node_modules/framer-motion)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$externals$5d2f$framer$2d$motion__$5b$external$5d$__$28$framer$2d$motion$2c$__esm_import$2c$__$5b$project$5d2f$automotoverse$2f$node_modules$2f$framer$2d$motion$29$__
]);
[__TURBOPACK__imported__module__$5b$externals$5d2f$framer$2d$motion__$5b$external$5d$__$28$framer$2d$motion$2c$__esm_import$2c$__$5b$project$5d2f$automotoverse$2f$node_modules$2f$framer$2d$motion$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
const AutomotoversePortal = ()=>{
    const [nfts, setNfts] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])([]);
    const [selectedNFT, setSelectedNFT] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])(null);
    const [activities, setActivities] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])([]);
    const [wsConnected, setWsConnected] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])(false);
    const [activeTab, setActiveTab] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])('grid');
    const [activatingPower, setActivatingPower] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])(null);
    const wsRef = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useRef"])(null);
    const canvasRef = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useRef"])(null);
    // Fetch NFTs from API
    (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useEffect"])(()=>{
        const fetchNFTs = async ()=>{
            try {
                const response = await fetch('https://world.greenbanaanas.com/api/nfts');
                const data = await response.json();
                if (data.success) {
                    setNfts(data.nfts);
                }
            } catch (error) {
                console.error('Error fetching NFTs:', error);
            }
        };
        fetchNFTs();
        const interval = setInterval(fetchNFTs, 10000);
        return ()=>clearInterval(interval);
    }, []);
    // Neural grid background animation
    (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useEffect"])(()=>{
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        const nodes = Array.from({
            length: 50
        }, ()=>({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5
            }));
        let animationId;
        const animate = ()=>{
            ctx.fillStyle = 'rgba(10, 10, 15, 0.1)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.strokeStyle = 'rgba(0, 255, 65, 0.1)';
            ctx.lineWidth = 1;
            for(let i = 0; i < nodes.length; i++){
                for(let j = i + 1; j < nodes.length; j++){
                    const dx = nodes[i].x - nodes[j].x;
                    const dy = nodes[i].y - nodes[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 150) {
                        ctx.beginPath();
                        ctx.moveTo(nodes[i].x, nodes[i].y);
                        ctx.lineTo(nodes[j].x, nodes[j].y);
                        ctx.stroke();
                    }
                }
            }
            nodes.forEach((node)=>{
                node.x += node.vx;
                node.y += node.vy;
                if (node.x < 0 || node.x > canvas.width) node.vx *= -1;
                if (node.y < 0 || node.y > canvas.height) node.vy *= -1;
                ctx.beginPath();
                ctx.arc(node.x, node.y, 2, 0, Math.PI * 2);
                ctx.fillStyle = '#00ff41';
                ctx.fill();
            });
            animationId = requestAnimationFrame(animate);
        };
        animate();
        const handleResize = ()=>{
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        window.addEventListener('resize', handleResize);
        return ()=>{
            cancelAnimationFrame(animationId);
            window.removeEventListener('resize', handleResize);
        };
    }, []);
    // WebSocket connection
    (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useEffect"])(()=>{
        const connectWebSocket = ()=>{
            const ws = new WebSocket('wss://world.greenbanaanas.com/ws');
            wsRef.current = ws;
            ws.onopen = ()=>{
                setWsConnected(true);
            };
            ws.onmessage = (event)=>{
                const message = JSON.parse(event.data);
                if (message.type === 'nft_minted') {
                    setNfts((prev)=>[
                            message.data,
                            ...prev
                        ]);
                    addActivity(`🎨 ${message.data.name} spawned with ${message.data.superpower || 'unknown power'}`);
                }
            };
            ws.onerror = ()=>setWsConnected(false);
            ws.onclose = ()=>{
                setWsConnected(false);
                setTimeout(connectWebSocket, 3000);
            };
        };
        connectWebSocket();
        return ()=>{
            if (wsRef.current) wsRef.current.close();
        };
    }, []);
    const addActivity = (text)=>{
        setActivities((prev)=>[
                {
                    id: Date.now(),
                    text,
                    timestamp: new Date()
                },
                ...prev
            ].slice(0, 50));
    };
    const getTypeColor = (type)=>{
        return type === 'car' ? '#00ff41' : '#ff0080';
    };
    const getRarityColor = (rarity)=>{
        switch(rarity){
            case 'legendary':
                return '#FFD700';
            case 'epic':
                return '#9d00ff';
            case 'rare':
                return '#00d4ff';
            default:
                return '#00ff41';
        }
    };
    const activateSuperpower = async (nft)=>{
        if (!nft.superpower) return;
        setActivatingPower(nft.id);
        addActivity(`⚡ ${nft.name} activating ${nft.superpower}!`);
        // Simulate power activation
        setTimeout(()=>{
            setActivatingPower(null);
            addActivity(`💥 ${nft.name}'s ${nft.superpower} complete!`);
        }, 2000);
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
        style: {
            width: '100vw',
            height: '100vh',
            background: '#0a0a0f',
            color: '#00ff41',
            fontFamily: '"Orbitron", "JetBrains Mono", monospace',
            overflow: 'hidden',
            position: 'relative'
        },
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("canvas", {
                ref: canvasRef,
                style: {
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    zIndex: 0
                }
            }, void 0, false, {
                fileName: "[project]/automotoverse/pages/index.jsx",
                lineNumber: 181,
                columnNumber: 7
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                style: {
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    background: 'repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.15), rgba(0, 0, 0, 0.15) 1px, transparent 1px, transparent 2px)',
                    pointerEvents: 'none',
                    zIndex: 10,
                    opacity: 0.3
                }
            }, void 0, false, {
                fileName: "[project]/automotoverse/pages/index.jsx",
                lineNumber: 194,
                columnNumber: 7
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$externals$5d2f$framer$2d$motion__$5b$external$5d$__$28$framer$2d$motion$2c$__esm_import$2c$__$5b$project$5d2f$automotoverse$2f$node_modules$2f$framer$2d$motion$29$__["motion"].div, {
                initial: {
                    opacity: 0,
                    y: -30
                },
                animate: {
                    opacity: 1,
                    y: 0
                },
                transition: {
                    duration: 1
                },
                style: {
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    padding: '30px 50px',
                    background: 'linear-gradient(180deg, rgba(10,10,15,0.95) 0%, rgba(10,10,15,0) 100%)',
                    zIndex: 20,
                    borderBottom: '1px solid #00ff4120'
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                        style: {
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                        style: {
                                            fontSize: '12px',
                                            letterSpacing: '0.3em',
                                            opacity: 0.6,
                                            marginBottom: '8px',
                                            fontFamily: 'JetBrains Mono'
                                        },
                                        children: "GREENBANAANAS NEURAL NETWORK"
                                    }, void 0, false, {
                                        fileName: "[project]/automotoverse/pages/index.jsx",
                                        lineNumber: 224,
                                        columnNumber: 13
                                    }, ("TURBOPACK compile-time value", void 0)),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                        style: {
                                            fontSize: '42px',
                                            fontWeight: '700',
                                            letterSpacing: '0.05em',
                                            background: 'linear-gradient(90deg, #00ff41 0%, #00d4ff 100%)',
                                            WebkitBackgroundClip: 'text',
                                            WebkitTextFillColor: 'transparent',
                                            textShadow: 'none'
                                        },
                                        children: "AUTOMOTOVERSE"
                                    }, void 0, false, {
                                        fileName: "[project]/automotoverse/pages/index.jsx",
                                        lineNumber: 233,
                                        columnNumber: 13
                                    }, ("TURBOPACK compile-time value", void 0)),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                        style: {
                                            fontSize: '11px',
                                            opacity: 0.5,
                                            marginTop: '6px',
                                            letterSpacing: '0.2em',
                                            fontFamily: 'JetBrains Mono'
                                        },
                                        children: "HOT ROD SUPERHEROES • AUTONOMOUS AI ENTITIES"
                                    }, void 0, false, {
                                        fileName: "[project]/automotoverse/pages/index.jsx",
                                        lineNumber: 244,
                                        columnNumber: 13
                                    }, ("TURBOPACK compile-time value", void 0))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/automotoverse/pages/index.jsx",
                                lineNumber: 223,
                                columnNumber: 11
                            }, ("TURBOPACK compile-time value", void 0)),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                style: {
                                    textAlign: 'right'
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$externals$5d2f$framer$2d$motion__$5b$external$5d$__$28$framer$2d$motion$2c$__esm_import$2c$__$5b$project$5d2f$automotoverse$2f$node_modules$2f$framer$2d$motion$29$__["motion"].div, {
                                        animate: {
                                            opacity: wsConnected ? [
                                                0.5,
                                                1,
                                                0.5
                                            ] : 0.3
                                        },
                                        transition: {
                                            duration: 2,
                                            repeat: Infinity
                                        },
                                        style: {
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '10px',
                                            fontSize: '11px',
                                            fontFamily: 'JetBrains Mono'
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                                style: {
                                                    width: '10px',
                                                    height: '10px',
                                                    borderRadius: '50%',
                                                    background: wsConnected ? '#00ff41' : '#ff0080',
                                                    boxShadow: wsConnected ? '0 0 15px #00ff41' : 'none'
                                                }
                                            }, void 0, false, {
                                                fileName: "[project]/automotoverse/pages/index.jsx",
                                                lineNumber: 267,
                                                columnNumber: 15
                                            }, ("TURBOPACK compile-time value", void 0)),
                                            wsConnected ? 'NEURAL LINK ACTIVE' : 'RECONNECTING...'
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/automotoverse/pages/index.jsx",
                                        lineNumber: 256,
                                        columnNumber: 13
                                    }, ("TURBOPACK compile-time value", void 0)),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                        style: {
                                            fontSize: '10px',
                                            opacity: 0.4,
                                            marginTop: '8px',
                                            fontFamily: 'JetBrains Mono'
                                        },
                                        children: [
                                            nfts.length,
                                            " AUTONOMOUS ENTITIES"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/automotoverse/pages/index.jsx",
                                        lineNumber: 276,
                                        columnNumber: 13
                                    }, ("TURBOPACK compile-time value", void 0))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/automotoverse/pages/index.jsx",
                                lineNumber: 255,
                                columnNumber: 11
                            }, ("TURBOPACK compile-time value", void 0))
                        ]
                    }, void 0, true, {
                        fileName: "[project]/automotoverse/pages/index.jsx",
                        lineNumber: 222,
                        columnNumber: 9
                    }, ("TURBOPACK compile-time value", void 0)),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                        style: {
                            display: 'flex',
                            gap: '20px',
                            marginTop: '25px',
                            fontFamily: 'JetBrains Mono'
                        },
                        children: [
                            'grid',
                            'activity'
                        ].map((tab)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("button", {
                                onClick: ()=>setActiveTab(tab),
                                style: {
                                    background: activeTab === tab ? '#00ff4120' : 'transparent',
                                    border: `1px solid ${activeTab === tab ? '#00ff41' : '#00ff4130'}`,
                                    color: activeTab === tab ? '#00ff41' : '#00ff4160',
                                    padding: '10px 20px',
                                    fontSize: '11px',
                                    letterSpacing: '0.2em',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease',
                                    textTransform: 'uppercase',
                                    fontFamily: 'JetBrains Mono',
                                    fontWeight: '600'
                                },
                                children: tab === 'grid' ? '⚡ NEURAL GRID' : '📡 ACTIVITY STREAM'
                            }, tab, false, {
                                fileName: "[project]/automotoverse/pages/index.jsx",
                                lineNumber: 295,
                                columnNumber: 13
                            }, ("TURBOPACK compile-time value", void 0)))
                    }, void 0, false, {
                        fileName: "[project]/automotoverse/pages/index.jsx",
                        lineNumber: 288,
                        columnNumber: 9
                    }, ("TURBOPACK compile-time value", void 0))
                ]
            }, void 0, true, {
                fileName: "[project]/automotoverse/pages/index.jsx",
                lineNumber: 207,
                columnNumber: 7
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                style: {
                    position: 'absolute',
                    top: '200px',
                    left: '50px',
                    right: '50px',
                    bottom: '50px',
                    zIndex: 5,
                    overflowY: 'auto'
                },
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$externals$5d2f$framer$2d$motion__$5b$external$5d$__$28$framer$2d$motion$2c$__esm_import$2c$__$5b$project$5d2f$automotoverse$2f$node_modules$2f$framer$2d$motion$29$__["AnimatePresence"], {
                    mode: "wait",
                    children: [
                        activeTab === 'grid' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$externals$5d2f$framer$2d$motion__$5b$external$5d$__$28$framer$2d$motion$2c$__esm_import$2c$__$5b$project$5d2f$automotoverse$2f$node_modules$2f$framer$2d$motion$29$__["motion"].div, {
                            initial: {
                                opacity: 0,
                                x: -20
                            },
                            animate: {
                                opacity: 1,
                                x: 0
                            },
                            exit: {
                                opacity: 0,
                                x: 20
                            },
                            transition: {
                                duration: 0.3
                            },
                            style: {
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
                                gap: '25px'
                            },
                            children: nfts.map((nft, index)=>{
                                const rarityColor = getRarityColor(nft.rarity);
                                const typeColor = getTypeColor(nft.type);
                                const primaryColor = nft.visual_metadata?.primaryColor || typeColor;
                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$externals$5d2f$framer$2d$motion__$5b$external$5d$__$28$framer$2d$motion$2c$__esm_import$2c$__$5b$project$5d2f$automotoverse$2f$node_modules$2f$framer$2d$motion$29$__["motion"].div, {
                                    initial: {
                                        opacity: 0,
                                        scale: 0.9
                                    },
                                    animate: {
                                        opacity: 1,
                                        scale: 1
                                    },
                                    transition: {
                                        duration: 0.5,
                                        delay: index * 0.05
                                    },
                                    onClick: ()=>setSelectedNFT(selectedNFT?.id === nft.id ? null : nft),
                                    style: {
                                        background: 'rgba(0, 255, 65, 0.03)',
                                        border: `2px solid ${selectedNFT?.id === nft.id ? primaryColor : '#00ff4120'}`,
                                        borderRadius: '12px',
                                        padding: '25px',
                                        cursor: 'pointer',
                                        position: 'relative',
                                        overflow: 'hidden',
                                        transition: 'all 0.3s ease',
                                        boxShadow: selectedNFT?.id === nft.id ? `0 0 30px ${primaryColor}40` : 'none'
                                    },
                                    children: [
                                        nft.rarity && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                            style: {
                                                position: 'absolute',
                                                top: '15px',
                                                right: '15px',
                                                background: rarityColor,
                                                color: '#0a0a0f',
                                                padding: '6px 12px',
                                                borderRadius: '6px',
                                                fontSize: '9px',
                                                fontWeight: '700',
                                                letterSpacing: '0.1em',
                                                textTransform: 'uppercase',
                                                fontFamily: 'JetBrains Mono',
                                                boxShadow: `0 0 20px ${rarityColor}80`
                                            },
                                            children: nft.rarity
                                        }, void 0, false, {
                                            fileName: "[project]/automotoverse/pages/index.jsx",
                                            lineNumber: 368,
                                            columnNumber: 23
                                        }, ("TURBOPACK compile-time value", void 0)),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$externals$5d2f$framer$2d$motion__$5b$external$5d$__$28$framer$2d$motion$2c$__esm_import$2c$__$5b$project$5d2f$automotoverse$2f$node_modules$2f$framer$2d$motion$29$__["motion"].div, {
                                            animate: {
                                                opacity: [
                                                    0.3,
                                                    0.7,
                                                    0.3
                                                ],
                                                scale: [
                                                    1,
                                                    1.2,
                                                    1
                                                ]
                                            },
                                            transition: {
                                                duration: 2,
                                                repeat: Infinity,
                                                ease: 'easeInOut'
                                            },
                                            style: {
                                                position: 'absolute',
                                                top: '20px',
                                                left: '20px',
                                                width: '12px',
                                                height: '12px',
                                                borderRadius: '50%',
                                                background: primaryColor,
                                                boxShadow: `0 0 20px ${primaryColor}`
                                            }
                                        }, void 0, false, {
                                            fileName: "[project]/automotoverse/pages/index.jsx",
                                            lineNumber: 388,
                                            columnNumber: 21
                                        }, ("TURBOPACK compile-time value", void 0)),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                            style: {
                                                fontSize: '9px',
                                                letterSpacing: '0.2em',
                                                color: typeColor,
                                                marginBottom: '12px',
                                                marginTop: '10px',
                                                fontFamily: 'JetBrains Mono',
                                                fontWeight: '600'
                                            },
                                            children: [
                                                nft.type.toUpperCase(),
                                                " • ",
                                                nft.blockchain.toUpperCase()
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/automotoverse/pages/index.jsx",
                                            lineNumber: 410,
                                            columnNumber: 21
                                        }, ("TURBOPACK compile-time value", void 0)),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                            style: {
                                                fontSize: '20px',
                                                fontWeight: '700',
                                                marginBottom: '8px',
                                                color: '#fff',
                                                letterSpacing: '0.03em'
                                            },
                                            children: nft.name
                                        }, void 0, false, {
                                            fileName: "[project]/automotoverse/pages/index.jsx",
                                            lineNumber: 422,
                                            columnNumber: 21
                                        }, ("TURBOPACK compile-time value", void 0)),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                            style: {
                                                fontSize: '10px',
                                                opacity: 0.5,
                                                marginBottom: '15px',
                                                fontFamily: 'JetBrains Mono'
                                            },
                                            children: nft.token_id
                                        }, void 0, false, {
                                            fileName: "[project]/automotoverse/pages/index.jsx",
                                            lineNumber: 432,
                                            columnNumber: 21
                                        }, ("TURBOPACK compile-time value", void 0)),
                                        nft.superpower && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                            style: {
                                                background: `${primaryColor}15`,
                                                border: `1px solid ${primaryColor}40`,
                                                borderRadius: '8px',
                                                padding: '12px',
                                                marginBottom: '15px'
                                            },
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                                    style: {
                                                        fontSize: '8px',
                                                        opacity: 0.6,
                                                        marginBottom: '6px',
                                                        fontFamily: 'JetBrains Mono',
                                                        letterSpacing: '0.15em'
                                                    },
                                                    children: "SUPERPOWER"
                                                }, void 0, false, {
                                                    fileName: "[project]/automotoverse/pages/index.jsx",
                                                    lineNumber: 450,
                                                    columnNumber: 25
                                                }, ("TURBOPACK compile-time value", void 0)),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                                    style: {
                                                        fontSize: '14px',
                                                        color: primaryColor,
                                                        fontWeight: '600',
                                                        letterSpacing: '0.05em'
                                                    },
                                                    children: [
                                                        "⚡ ",
                                                        nft.superpower
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/automotoverse/pages/index.jsx",
                                                    lineNumber: 459,
                                                    columnNumber: 25
                                                }, ("TURBOPACK compile-time value", void 0))
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/automotoverse/pages/index.jsx",
                                            lineNumber: 443,
                                            columnNumber: 23
                                        }, ("TURBOPACK compile-time value", void 0)),
                                        nft.visual_metadata && Object.keys(nft.visual_metadata).length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                            style: {
                                                display: 'flex',
                                                gap: '8px',
                                                marginBottom: '15px',
                                                flexWrap: 'wrap'
                                            },
                                            children: [
                                                nft.visual_metadata.primaryColor && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                                    style: {
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '6px',
                                                        fontSize: '9px',
                                                        fontFamily: 'JetBrains Mono'
                                                    },
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                                            style: {
                                                                width: '16px',
                                                                height: '16px',
                                                                borderRadius: '3px',
                                                                background: nft.visual_metadata.primaryColor,
                                                                border: '1px solid #00ff4140',
                                                                boxShadow: `0 0 10px ${nft.visual_metadata.primaryColor}60`
                                                            }
                                                        }, void 0, false, {
                                                            fileName: "[project]/automotoverse/pages/index.jsx",
                                                            lineNumber: 486,
                                                            columnNumber: 29
                                                        }, ("TURBOPACK compile-time value", void 0)),
                                                        "PRIMARY"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/automotoverse/pages/index.jsx",
                                                    lineNumber: 479,
                                                    columnNumber: 27
                                                }, ("TURBOPACK compile-time value", void 0)),
                                                nft.visual_metadata.specialEffects && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                                    style: {
                                                        fontSize: '9px',
                                                        opacity: 0.7,
                                                        fontFamily: 'JetBrains Mono',
                                                        background: 'rgba(0, 255, 65, 0.1)',
                                                        padding: '4px 8px',
                                                        borderRadius: '4px'
                                                    },
                                                    children: nft.visual_metadata.specialEffects.replace(/_/g, ' ').toUpperCase()
                                                }, void 0, false, {
                                                    fileName: "[project]/automotoverse/pages/index.jsx",
                                                    lineNumber: 498,
                                                    columnNumber: 27
                                                }, ("TURBOPACK compile-time value", void 0))
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/automotoverse/pages/index.jsx",
                                            lineNumber: 472,
                                            columnNumber: 23
                                        }, ("TURBOPACK compile-time value", void 0)),
                                        nft.attributes && Object.keys(nft.attributes).length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                            style: {
                                                display: 'grid',
                                                gridTemplateColumns: 'repeat(2, 1fr)',
                                                gap: '10px',
                                                marginBottom: '15px'
                                            },
                                            children: Object.entries(nft.attributes).slice(0, 4).map(([key, value])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                                    style: {
                                                        background: 'rgba(0, 255, 65, 0.05)',
                                                        padding: '8px',
                                                        borderRadius: '4px',
                                                        fontSize: '9px',
                                                        fontFamily: 'JetBrains Mono'
                                                    },
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                                            style: {
                                                                opacity: 0.5,
                                                                marginBottom: '3px'
                                                            },
                                                            children: key.toUpperCase()
                                                        }, void 0, false, {
                                                            fileName: "[project]/automotoverse/pages/index.jsx",
                                                            lineNumber: 531,
                                                            columnNumber: 29
                                                        }, ("TURBOPACK compile-time value", void 0)),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                                            style: {
                                                                color: '#00ff41',
                                                                fontWeight: '600'
                                                            },
                                                            children: typeof value === 'number' ? value : value.toString()
                                                        }, void 0, false, {
                                                            fileName: "[project]/automotoverse/pages/index.jsx",
                                                            lineNumber: 534,
                                                            columnNumber: 29
                                                        }, ("TURBOPACK compile-time value", void 0))
                                                    ]
                                                }, key, true, {
                                                    fileName: "[project]/automotoverse/pages/index.jsx",
                                                    lineNumber: 521,
                                                    columnNumber: 27
                                                }, ("TURBOPACK compile-time value", void 0)))
                                        }, void 0, false, {
                                            fileName: "[project]/automotoverse/pages/index.jsx",
                                            lineNumber: 514,
                                            columnNumber: 23
                                        }, ("TURBOPACK compile-time value", void 0)),
                                        nft.superpower && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("button", {
                                            onClick: (e)=>{
                                                e.stopPropagation();
                                                activateSuperpower(nft);
                                            },
                                            disabled: activatingPower === nft.id,
                                            style: {
                                                width: '100%',
                                                background: activatingPower === nft.id ? `${primaryColor}80` : `${primaryColor}20`,
                                                border: `1px solid ${primaryColor}`,
                                                color: primaryColor,
                                                padding: '12px',
                                                borderRadius: '6px',
                                                fontSize: '11px',
                                                fontWeight: '600',
                                                letterSpacing: '0.1em',
                                                cursor: activatingPower === nft.id ? 'not-allowed' : 'pointer',
                                                transition: 'all 0.3s ease',
                                                fontFamily: 'JetBrains Mono',
                                                marginBottom: '12px',
                                                textTransform: 'uppercase'
                                            },
                                            children: activatingPower === nft.id ? '⚡ ACTIVATING...' : '⚡ ACTIVATE POWER'
                                        }, void 0, false, {
                                            fileName: "[project]/automotoverse/pages/index.jsx",
                                            lineNumber: 544,
                                            columnNumber: 23
                                        }, ("TURBOPACK compile-time value", void 0)),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                            style: {
                                                fontSize: '9px',
                                                opacity: 0.4,
                                                fontFamily: 'JetBrains Mono',
                                                borderTop: '1px solid #00ff4110',
                                                paddingTop: '12px'
                                            },
                                            children: [
                                                "LOCATION: ",
                                                nft.current_portal?.toUpperCase() || 'VOID'
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/automotoverse/pages/index.jsx",
                                            lineNumber: 574,
                                            columnNumber: 21
                                        }, ("TURBOPACK compile-time value", void 0)),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$externals$5d2f$framer$2d$motion__$5b$external$5d$__$28$framer$2d$motion$2c$__esm_import$2c$__$5b$project$5d2f$automotoverse$2f$node_modules$2f$framer$2d$motion$29$__["AnimatePresence"], {
                                            children: selectedNFT?.id === nft.id && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$externals$5d2f$framer$2d$motion__$5b$external$5d$__$28$framer$2d$motion$2c$__esm_import$2c$__$5b$project$5d2f$automotoverse$2f$node_modules$2f$framer$2d$motion$29$__["motion"].div, {
                                                initial: {
                                                    opacity: 0,
                                                    height: 0
                                                },
                                                animate: {
                                                    opacity: 1,
                                                    height: 'auto'
                                                },
                                                exit: {
                                                    opacity: 0,
                                                    height: 0
                                                },
                                                style: {
                                                    marginTop: '20px',
                                                    paddingTop: '20px',
                                                    borderTop: '1px solid #00ff4120'
                                                },
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                                        style: {
                                                            fontSize: '10px',
                                                            marginBottom: '12px',
                                                            fontFamily: 'JetBrains Mono',
                                                            color: '#00d4ff',
                                                            letterSpacing: '0.15em'
                                                        },
                                                        children: "ATTENTION MATRIX CONFIGURATION"
                                                    }, void 0, false, {
                                                        fileName: "[project]/automotoverse/pages/index.jsx",
                                                        lineNumber: 597,
                                                        columnNumber: 27
                                                    }, ("TURBOPACK compile-time value", void 0)),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                                        style: {
                                                            background: 'rgba(0, 212, 255, 0.05)',
                                                            padding: '12px',
                                                            borderRadius: '6px',
                                                            fontSize: '9px',
                                                            fontFamily: 'monospace',
                                                            color: '#00d4ff',
                                                            maxHeight: '150px',
                                                            overflowY: 'auto'
                                                        },
                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("pre", {
                                                            style: {
                                                                margin: 0
                                                            },
                                                            children: JSON.stringify(nft.attention_matrix, null, 2)
                                                        }, void 0, false, {
                                                            fileName: "[project]/automotoverse/pages/index.jsx",
                                                            lineNumber: 616,
                                                            columnNumber: 29
                                                        }, ("TURBOPACK compile-time value", void 0))
                                                    }, void 0, false, {
                                                        fileName: "[project]/automotoverse/pages/index.jsx",
                                                        lineNumber: 606,
                                                        columnNumber: 27
                                                    }, ("TURBOPACK compile-time value", void 0))
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/automotoverse/pages/index.jsx",
                                                lineNumber: 587,
                                                columnNumber: 25
                                            }, ("TURBOPACK compile-time value", void 0))
                                        }, void 0, false, {
                                            fileName: "[project]/automotoverse/pages/index.jsx",
                                            lineNumber: 585,
                                            columnNumber: 21
                                        }, ("TURBOPACK compile-time value", void 0))
                                    ]
                                }, nft.id, true, {
                                    fileName: "[project]/automotoverse/pages/index.jsx",
                                    lineNumber: 348,
                                    columnNumber: 19
                                }, ("TURBOPACK compile-time value", void 0));
                            })
                        }, "grid", false, {
                            fileName: "[project]/automotoverse/pages/index.jsx",
                            lineNumber: 330,
                            columnNumber: 13
                        }, ("TURBOPACK compile-time value", void 0)),
                        activeTab === 'activity' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$externals$5d2f$framer$2d$motion__$5b$external$5d$__$28$framer$2d$motion$2c$__esm_import$2c$__$5b$project$5d2f$automotoverse$2f$node_modules$2f$framer$2d$motion$29$__["motion"].div, {
                            initial: {
                                opacity: 0,
                                x: -20
                            },
                            animate: {
                                opacity: 1,
                                x: 0
                            },
                            exit: {
                                opacity: 0,
                                x: 20
                            },
                            transition: {
                                duration: 0.3
                            },
                            style: {
                                background: 'rgba(0, 255, 65, 0.03)',
                                border: '1px solid #00ff4120',
                                borderRadius: '8px',
                                padding: '30px',
                                maxWidth: '900px',
                                margin: '0 auto'
                            },
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                    style: {
                                        fontSize: '14px',
                                        marginBottom: '25px',
                                        letterSpacing: '0.2em',
                                        fontFamily: 'JetBrains Mono',
                                        color: '#00ff41'
                                    },
                                    children: "LIVE ACTIVITY STREAM"
                                }, void 0, false, {
                                    fileName: "[project]/automotoverse/pages/index.jsx",
                                    lineNumber: 645,
                                    columnNumber: 15
                                }, ("TURBOPACK compile-time value", void 0)),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                    style: {
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '12px',
                                        maxHeight: '600px',
                                        overflowY: 'auto'
                                    },
                                    children: activities.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                        style: {
                                            fontSize: '11px',
                                            opacity: 0.3,
                                            textAlign: 'center',
                                            padding: '40px',
                                            fontFamily: 'JetBrains Mono'
                                        },
                                        children: "Waiting for neural activity..."
                                    }, void 0, false, {
                                        fileName: "[project]/automotoverse/pages/index.jsx",
                                        lineNumber: 663,
                                        columnNumber: 19
                                    }, ("TURBOPACK compile-time value", void 0)) : activities.map((activity)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$externals$5d2f$framer$2d$motion__$5b$external$5d$__$28$framer$2d$motion$2c$__esm_import$2c$__$5b$project$5d2f$automotoverse$2f$node_modules$2f$framer$2d$motion$29$__["motion"].div, {
                                            initial: {
                                                opacity: 0,
                                                x: -20
                                            },
                                            animate: {
                                                opacity: 1,
                                                x: 0
                                            },
                                            style: {
                                                background: 'rgba(0, 255, 65, 0.05)',
                                                border: '1px solid #00ff4110',
                                                borderRadius: '6px',
                                                padding: '15px',
                                                fontSize: '11px',
                                                fontFamily: 'JetBrains Mono'
                                            },
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                                style: {
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    marginBottom: '8px'
                                                },
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("span", {
                                                        style: {
                                                            color: '#00ff41'
                                                        },
                                                        children: activity.text
                                                    }, void 0, false, {
                                                        fileName: "[project]/automotoverse/pages/index.jsx",
                                                        lineNumber: 692,
                                                        columnNumber: 25
                                                    }, ("TURBOPACK compile-time value", void 0)),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("span", {
                                                        style: {
                                                            opacity: 0.4,
                                                            fontSize: '9px'
                                                        },
                                                        children: activity.timestamp.toLocaleTimeString()
                                                    }, void 0, false, {
                                                        fileName: "[project]/automotoverse/pages/index.jsx",
                                                        lineNumber: 693,
                                                        columnNumber: 25
                                                    }, ("TURBOPACK compile-time value", void 0))
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/automotoverse/pages/index.jsx",
                                                lineNumber: 687,
                                                columnNumber: 23
                                            }, ("TURBOPACK compile-time value", void 0))
                                        }, activity.id, false, {
                                            fileName: "[project]/automotoverse/pages/index.jsx",
                                            lineNumber: 674,
                                            columnNumber: 21
                                        }, ("TURBOPACK compile-time value", void 0)))
                                }, void 0, false, {
                                    fileName: "[project]/automotoverse/pages/index.jsx",
                                    lineNumber: 655,
                                    columnNumber: 15
                                }, ("TURBOPACK compile-time value", void 0))
                            ]
                        }, "activity", true, {
                            fileName: "[project]/automotoverse/pages/index.jsx",
                            lineNumber: 630,
                            columnNumber: 13
                        }, ("TURBOPACK compile-time value", void 0))
                    ]
                }, void 0, true, {
                    fileName: "[project]/automotoverse/pages/index.jsx",
                    lineNumber: 328,
                    columnNumber: 9
                }, ("TURBOPACK compile-time value", void 0))
            }, void 0, false, {
                fileName: "[project]/automotoverse/pages/index.jsx",
                lineNumber: 319,
                columnNumber: 7
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$externals$5d2f$framer$2d$motion__$5b$external$5d$__$28$framer$2d$motion$2c$__esm_import$2c$__$5b$project$5d2f$automotoverse$2f$node_modules$2f$framer$2d$motion$29$__["motion"].div, {
                initial: {
                    opacity: 0,
                    y: 20
                },
                animate: {
                    opacity: 1,
                    y: 0
                },
                transition: {
                    duration: 1,
                    delay: 0.5
                },
                style: {
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: '15px 50px',
                    background: 'linear-gradient(0deg, rgba(10,10,15,0.95) 0%, rgba(10,10,15,0) 100%)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '9px',
                    opacity: 0.5,
                    zIndex: 20,
                    fontFamily: 'JetBrains Mono',
                    borderTop: '1px solid #00ff4110'
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                        children: [
                            "TOTAL ENTITIES: ",
                            nfts.length
                        ]
                    }, void 0, true, {
                        fileName: "[project]/automotoverse/pages/index.jsx",
                        lineNumber: 727,
                        columnNumber: 9
                    }, ("TURBOPACK compile-time value", void 0)),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                        children: [
                            "EPIC TIER: ",
                            nfts.filter((n)=>n.rarity === 'epic').length
                        ]
                    }, void 0, true, {
                        fileName: "[project]/automotoverse/pages/index.jsx",
                        lineNumber: 728,
                        columnNumber: 9
                    }, ("TURBOPACK compile-time value", void 0)),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                        children: [
                            "SUPERPOWERED: ",
                            nfts.filter((n)=>n.superpower).length
                        ]
                    }, void 0, true, {
                        fileName: "[project]/automotoverse/pages/index.jsx",
                        lineNumber: 729,
                        columnNumber: 9
                    }, ("TURBOPACK compile-time value", void 0))
                ]
            }, void 0, true, {
                fileName: "[project]/automotoverse/pages/index.jsx",
                lineNumber: 707,
                columnNumber: 7
            }, ("TURBOPACK compile-time value", void 0))
        ]
    }, void 0, true, {
        fileName: "[project]/automotoverse/pages/index.jsx",
        lineNumber: 171,
        columnNumber: 5
    }, ("TURBOPACK compile-time value", void 0));
};
const __TURBOPACK__default__export__ = AutomotoversePortal;
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__e8c03975._.js.map