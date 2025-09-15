const HoldEventList = {};
let isHolding = false;
let holdInterval = null;
let currentHoldIds = [];

// Register a hold event for a specific area and callback
export const registerHoldEvent = (area, callback) => {
    const id = Math.random().toString(36).substr(2, 9);
    HoldEventList[id] = { area, callback };

    return id;
};

export const clearHoldEvents = () => {
    for (const id in HoldEventList) {
        delete HoldEventList[id];
    }
};

export const removeHoldEvent = (id) => {
    delete HoldEventList[id];
};

window.addEventListener('mousedown', (e) => {
    const rect = e.target.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    currentHoldIds = [];
    for (const id in HoldEventList) {
        const event = HoldEventList[id];
        if (
            mouseX >= event.area.x &&
            mouseX <= event.area.x + event.area.width &&
            mouseY >= event.area.y &&
            mouseY <= event.area.y + event.area.height
        ) {
            currentHoldIds.push(id);
            event.callback(); // Fire once immediately
        }
    }
    if (currentHoldIds.length > 0) {
        isHolding = true;
        holdInterval = setInterval(() => {
            for (const id of currentHoldIds) {
                if (HoldEventList[id]) {
                    HoldEventList[id].callback();
                }
            }
        }, 1000/60); // ~60fps
    }
});

window.addEventListener('mouseup', () => {
    isHolding = false;
    currentHoldIds = [];
    if (holdInterval) {
        clearInterval(holdInterval);
        holdInterval = null;
    }
});