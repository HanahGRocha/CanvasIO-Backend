//delay/drop simulations

const chaos = {
    enabled: false,
    dropRate: 0.0,      // 0.2 = drop 20% messages
    delayMs: 0          // 300 = add 300ms delay
};

function setChaos({enabled, dropRate, delayMs} = {}) {
    if (typeof enabled === "boolean") chaos.enabled = enabled;
    if (typeof dropRate === "number") chaos.dropRate = Math.max(0, Math.min(1, dropRate));
    if (typeof delayMs === "number") chaos.delayMs = Math.max(0, delayMs);
    return chaos;
}

function getChaos() { return chaos; }

function maybeBroadcast(fn) {
    if (chaos.enabled && Math.random() < chaos.dropRate) return;
    const delay = chaos.enabled ? chaos.delayMs : 0;
    if (delay > 0) {setTimeout(fn, delay);}
    else {fn();}
}

module.exports = {
    setChaos,
    getChaos,
    maybeBroadcast
};