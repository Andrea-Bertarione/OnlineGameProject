export const settings = {
    volume: 0.5,
    music: 0.5,
};


export const updateSetting = (key, value) => {
    if (settings.hasOwnProperty(key)) {
        settings[key] = value;
        console.log(`Setting updated: ${key} = ${value}`);
    } else {
        console.warn(`Setting "${key}" does not exist.`);
    }
}