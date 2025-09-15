export const validStates = {
    MAIN_MENU: "MAIN_MENU",
    SETTINGS: "SETTINGS",
    CREDITS: "CREDITS",
    IN_GAME: "IN_GAME"
};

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