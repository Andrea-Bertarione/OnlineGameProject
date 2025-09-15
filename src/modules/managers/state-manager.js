export const validStates = {
    MAIN_MENU: "MAIN_MENU",
    SETTINGS: "SETTINGS",
    CREDITS: "CREDITS",
    IN_GAME: "IN_GAME",
    IN_COMBAT: "IN_COMBAT"
};

const houseMap = await fetch("./assets/exported_maps/house.json").then(res => res.json());
houseMap.name = "house";

const corridorMap = await fetch("./assets/exported_maps/corridor.json").then(res => res.json());
corridorMap.name = "corridor";

let currentState = validStates.MAIN_MENU;

export const getCurrentState = () => currentState;
export const setCurrentState = (newState) => {
    if (Object.values(validStates).includes(newState)) {
        currentState = newState;
        console.log(`State changed to: ${newState}`);
    } else {
        console.error(`Invalid state: ${newState}`);
    }
};

export const getCurrentStateData = () => {
    switch (currentState) {
        case validStates.MAIN_MENU:
            return { drawUIBackground: true };
        case validStates.SETTINGS:
            return { drawUIBackground: true };
        case validStates.CREDITS:
            return { drawUIBackground: true };
        case validStates.IN_GAME:
            return { drawUIBackground: false, map: houseMap, backgroundColor: "#6cb16cff" };
        case validStates.IN_COMBAT:
            return { drawUIBackground: false, map: corridorMap, backgroundColor: "#6cb16cff" };
        default:
            return { drawUIBackground: false };
    }
};