export const settings = {
    volume: 0.5,
    music: 0.5,
    backgroundColor: "#4d9446ff",
};


export const updateSetting = (key, value) => {
    if (settings.hasOwnProperty(key)) {
        settings[key] = value;
        console.log(`Setting updated: ${key} = ${value}`);
    } else {
        console.warn(`Setting "${key}" does not exist.`);
    }
}