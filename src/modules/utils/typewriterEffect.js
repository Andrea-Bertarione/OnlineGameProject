export default (data) => {
    let index = data.index;
    let lastUpdate = data.lastUpdate;
    const speed = data.speed || 50; // characters per second
    const currentTime = Date.now();
    let time_elapsed = data.time_elapsed || 0;

    if (index < data.text.length - 1) {
        if (time_elapsed >= 1000 / speed) {
            index++;
            lastUpdate = currentTime;
            time_elapsed = 0;
        }

        time_elapsed += currentTime - lastUpdate;

        return { textResult: data.text.substring(0, index), index: index, lastUpdate: currentTime, time_elapsed: time_elapsed, completed: false, speed: speed, text: data.text, next: data.next };
    }

    return { textResult: data.text, index: index, lastUpdate: currentTime, time_elapsed: time_elapsed, completed: true, speed: speed, text: data.text, next: data.next };
}