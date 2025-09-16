const levelUpCallbacks = {};

const pointsPerLevelUp = 5;
const levelingSpeed = 1.5;

// internal methods
const checkQuestCompletion = (quest) => {
    const allCompleted = quest.objectives.every(obj => obj.completed);
    if (allCompleted) {
        completeQuest(quest);
        const index = questsInProgress.indexOf(quest);
        if (index > -1) {
            questsInProgress.splice(index, 1);
        }
        questsCompleted.push(quest);
    }
}

const completeQuest = (quest) => {
    if (quest.rewards.xp) {
        gainXP(quest.rewards.xp);
    }
    if (quest.rewards.gold) {
        playerGold += quest.rewards.gold;
    }
    
}

const calculateXPForNextLevel = (level) => {
    return Math.exp((1+levelingSpeed), level) // Example: exponential growth
}

// Exported variables and functions
export class Quest {
    constructor(name, description, objectives, rewards) {
        this.name = name;
        this.description = description;
        this.objectives = objectives; // Array of { description: string, completed: boolean }
        this.rewards = rewards; // Object with rewards like { xp: number, gold: number, items: [] }
    }  
}

export const questsCompleted = [];
export const questsInProgress = [];
export let currentLevel = 1;
export let currentXP = 0;
export let stats = {
    constitution: 5,
    strength: 5,
    dexterity: 5,
    intelligence: 5,
    wisdom: 5,
    charisma: 5
}
export let availableStatPoints = 0;
export let playerGold = 0;
export let playerClass = "None";

export const addQuest = (quest) => {
    questsInProgress.push(quest);
}

export const completeObjective = (quest, objectiveIndex) => {
    if (quest.objectives[objectiveIndex]) {
        quest.objectives[objectiveIndex].completed = true;
        checkQuestCompletion(quest);
    }
}

export const gainXP = (amount) => {
    currentXP += amount;
    
    while (currentXP >= calculateXPForNextLevel(currentLevel)) {
        currentXP -= calculateXPForNextLevel(currentLevel);
        currentLevel++;
        availableStatPoints += pointsPerLevelUp;

        // Trigger level up callbacks
        for (const id in levelUpCallbacks) {
            levelUpCallbacks[id](currentLevel);
        }
    }

    if (currentXP < 0) currentXP = 0;
    if (currentLevel < 1) currentLevel = 1;
}

export const registerLevelUpEvent = (callback) => {
    const id = Symbol("levelUpEvent");
    levelUpCallbacks[id] = callback;
    return id;
}

export const removeLevelUpEvent = (id) => {
    delete levelUpCallbacks[id];
}