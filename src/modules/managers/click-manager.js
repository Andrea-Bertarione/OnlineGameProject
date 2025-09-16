const clickEventList = {};

export const registerClickEvent = (area, callback) => {
    const id = Math.random().toString(36).substr(2, 9);
    clickEventList[id] = { area, callback };

    //console.log("Registered click event:", id, area);

    return id;
}

export const clearClickEvents = () => {
    clickEventList.length = 0;
}

export const removeClickEvent = (id) => {
    delete clickEventList[id];
    //console.log("Removed click event:", id);
}

window.addEventListener('click', (e) => {
    const rect = e.target.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    for (const id in clickEventList) { 
        const event = clickEventList[id];
        if (mouseX >= event.area.x && mouseX <= event.area.x + event.area.width &&
            mouseY >= event.area.y && mouseY <= event.area.y + event.area.height) {
            event.callback();
        }
    }
});