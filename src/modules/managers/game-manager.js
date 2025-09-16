const levelUpCallbacks = {};

const pointsPerLevelUp = 5;
const levelingSpeed = 1.5;

export class Item {
    constructor(name, description, value) {
        this.id = Symbol("item");
        this.name = name;
        this.description = description;
        this.value = value;
    }

    sell() {
        if (this.value > 0) {
            playerGold += this.value;
            removeItemFromInventory(this);
        }
    }
}

export class Weapon extends Item {
    constructor(name, description, value, damage, damageType = "Physical") {
        super(name, description, value);
        this.damage = damage;
        this.damageType = damageType;
    }

    equip() {
        equipment.weapon = this;
    }

    unequip() {
        if (equipment.weapon === this) {
            equipment.weapon = null;
        }
    }
}

export class Armor extends Item {
    constructor(name, description, value, defense, slot) {
        super(name, description, value);
        this.defense = defense;
        this.slot = slot; // e.g., "head", "chest", "legs"
    }

    equip() {
        equipment[this.slot] = this;
    }

    unequip() {
        if (equipment[this.slot] === this) {
            equipment[this.slot] = null;
        }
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

export class Character {
    constructor(name, charClass, level = 1, stats = {}) {
        this.name = name;
        this.charClass = charClass;
        this.level = level;
        this.stats = Object.assign({
            constitution: 5,
            strength: 5,
            dexterity: 5,
            intelligence: 5,
            wisdom: 5,
            charisma: 5
        }, stats);
        this.equipment = {
            head: null,
            chest: null,
            legs: null,
            weapon: null,
        };
        this.inventory = [];
        this.currentXP = 0;
    }

    gainXP(amount) {
        this.currentXP += amount;
        // Level up logic can be added here or in Player subclass
    }

    addItem(item) {
        this.inventory.push(item);
    }

    removeItem(item) {
        const idx = this.inventory.indexOf(item);
        if (idx > -1) this.inventory.splice(idx, 1);
    }

    equip(item, slot) {
        this.equipment[slot] = item;
    }

    unequip(slot) {
        this.equipment[slot] = null;
    }
}

export class Player extends Character {
    constructor(name, charClass) {
        super(name, charClass);
        this.availableStatPoints = 0;
        this.gold = 0;
        this.questsCompleted = [];
        this.questsInProgress = [];
        this.playerClass = charClass;
    }

    levelUp() {
        this.level++;
        this.availableStatPoints += 5; // or use pointsPerLevelUp
    }

    gainXP(amount) {
        super.gainXP(amount);
        while (this.currentXP >= calculateXPForNextLevel(this.level)) {
            this.currentXP -= calculateXPForNextLevel(this.level);
            this.levelUp();
        }
    }

    addQuest(quest) {
        this.questsInProgress.push(quest);
    }

    checkQuestCompletion (quest) {
        const allCompleted = quest.objectives.every(obj => obj.completed);
        if (allCompleted) {
            this.completeQuest(quest);
            const index = questsInProgress.indexOf(quest);
            if (index > -1) {
                questsInProgress.splice(index, 1);
            }
            questsCompleted.push(quest);
        }
    }

    completeObjective(quest, objectiveIndex) {
        if (this.questsInProgress.includes(quest) && quest.objectives[objectiveIndex]) {
            quest.objectives[objectiveIndex].completed = true;
            this.checkQuestCompletion(quest);
        }
    }

    completeQuest(quest) {
        const idx = this.questsInProgress.indexOf(quest);
        if (idx > -1) {
            this.questsInProgress.splice(idx, 1);
            this.questsCompleted.push(quest);
            if (quest.rewards.xp) this.gainXP(quest.rewards.xp);
            if (quest.rewards.gold) this.gold += quest.rewards.gold;
            if (quest.rewards.items) {
                quest.rewards.items.forEach(item => this.addItem(item));
            }
        }
    }
}

export const registerLevelUpEvent = (callback) => {
    const id = Symbol("levelUpEvent");
    levelUpCallbacks[id] = callback;
    return id;
}

export const removeLevelUpEvent = (id) => {
    delete levelUpCallbacks[id];
}

export const playerInstance = new Player("Test", "None");