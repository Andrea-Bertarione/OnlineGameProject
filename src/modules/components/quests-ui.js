import { playerInstance } from '../managers/game-manager.js';
import { registerClickEvent, removeClickEvent } from '../managers/click-manager.js';

const mainTextColor = "#ffffffff";
const mainOutlineColor = "#000";
const mainOutlineWidth = 5;
const objectiveButtonWidth = 24;
const objectiveButtonHeight = 24;
const takeRewardButtonWidth = 120;
const takeRewardButtonHeight = 32;

// Store click event IDs to clean up if needed
const questClickEvents = {};

const drawQuest = (canvasContext, quest, x, y, width, questIndex, isCompleted = false) => {
    const padding = 20;
    const titleHeight = 30;
    const objectiveHeight = 32;
    const rewardHeight = 28;

    // Calculate height based on number of objectives and rewards
    const height = titleHeight + (quest.objectives.length * objectiveHeight) + (quest.rewards ? rewardHeight : 0) + (padding * 2) + 50;

    // Background
    canvasContext.save();
    canvasContext.shadowColor = "#000000aa";
    canvasContext.shadowOffsetX = mainOutlineWidth;
    canvasContext.shadowOffsetY = mainOutlineWidth;
    canvasContext.lineWidth = mainOutlineWidth;
    canvasContext.fillStyle = 'rgba(0, 0, 0, 0.5)';
    canvasContext.fillRect(x, y, width, height);
    canvasContext.strokeStyle = mainOutlineColor;
    canvasContext.strokeRect(x, y, width, height);
    canvasContext.restore();

    // Title
    canvasContext.fillStyle = 'white';
    canvasContext.font = 'bold 16px Arial';
    canvasContext.textAlign = "left";
    canvasContext.textBaseline = "top";
    canvasContext.fillText(quest.name, x + padding, y + padding);

    // Description
    canvasContext.font = '14px Arial';
    const descY = y + padding + titleHeight;
    canvasContext.fillText(quest.description, x + padding, descY);

    // Objectives
    let currentY = descY + 24;
    canvasContext.font = 'italic 13px Arial';
    let allObjectivesCompleted = true;
    for (let i = 0; i < quest.objectives.length; i++) {
        const obj = quest.objectives[i];
        const status = obj.completed ? '[x]' : '[ ]';

        // Draw button if not completed
        if (!obj.completed && !isCompleted) {
            canvasContext.save();
            canvasContext.fillStyle = "#222";
            canvasContext.strokeStyle = mainTextColor;
            canvasContext.lineWidth = 2;
            canvasContext.fillRect(x + padding, currentY, objectiveButtonWidth, objectiveButtonHeight);
            canvasContext.strokeRect(x + padding, currentY, objectiveButtonWidth, objectiveButtonHeight);
            canvasContext.fillStyle = mainTextColor;
            canvasContext.font = "bold 16px Arial";
            canvasContext.textAlign = "center";
            canvasContext.textBaseline = "middle";
            canvasContext.fillText("✓", x + padding + objectiveButtonWidth / 2, currentY + objectiveButtonHeight / 2);
            canvasContext.restore();

            // Register click event for this objective button
            const eventKey = `quest${questIndex}_obj${i}`;
            if (!questClickEvents[eventKey]) {
                questClickEvents[eventKey] = registerClickEvent(
                    {
                        x: x + padding,
                        y: currentY,
                        width: objectiveButtonWidth,
                        height: objectiveButtonHeight
                    },
                    () => {
                        obj.completed = true;
                    }
                );
            }
            allObjectivesCompleted = false;
        } else if (!obj.completed) {
            allObjectivesCompleted = false;
        }

        // Draw objective text next to the button
        canvasContext.font = 'italic 13px Arial';
        canvasContext.textAlign = "left";
        canvasContext.textBaseline = "middle";
        canvasContext.fillStyle = obj.completed ? "#8f8" : mainTextColor;
        canvasContext.fillText(
            `${status} ${obj.description}`,
            x + padding + objectiveButtonWidth + 10,
            currentY + objectiveButtonHeight / 2
        );

        currentY += objectiveHeight;
    }

    // Take Reward Button
    if (allObjectivesCompleted && !isCompleted) {
        const btnX = x + width - takeRewardButtonWidth - padding;
        const btnY = currentY;
        canvasContext.save();
        canvasContext.fillStyle = "#2a2";
        canvasContext.strokeStyle = mainTextColor;
        canvasContext.lineWidth = 2;
        canvasContext.fillRect(btnX, btnY, takeRewardButtonWidth, takeRewardButtonHeight);
        canvasContext.strokeRect(btnX, btnY, takeRewardButtonWidth, takeRewardButtonHeight);
        canvasContext.fillStyle = mainTextColor;
        canvasContext.font = "bold 16px Arial";
        canvasContext.textAlign = "center";
        canvasContext.textBaseline = "middle";
        canvasContext.fillText("Take Reward", btnX + takeRewardButtonWidth / 2, btnY + takeRewardButtonHeight / 2);
        canvasContext.restore();

        // Register click event for the reward button
        const rewardEventKey = `quest${questIndex}_reward`;
        if (!questClickEvents[rewardEventKey]) {
            questClickEvents[rewardEventKey] = registerClickEvent(
                {
                    x: btnX,
                    y: btnY,
                    width: takeRewardButtonWidth,
                    height: takeRewardButtonHeight
                },
                () => {
                    if (typeof quest.onComplete === "function") quest.onComplete();
                    playerInstance.questsCompleted.push(quest);
                    playerInstance.questsInProgress.splice(questIndex, 1);
                    for (const key in questClickEvents) {
                        if (key.startsWith(`quest${questIndex}_`)) {
                            removeClickEvent(questClickEvents[key]);
                            delete questClickEvents[key];
                        }
                    }
                }
            );
        }
        currentY += takeRewardButtonHeight + 8;
    }

    // Rewards text
    if (quest.rewards) {
        let rewardText = 'Rewards: ';
        if (quest.rewards.xp) rewardText += `${quest.rewards.xp} XP `;
        if (quest.rewards.gold) rewardText += `${quest.rewards.gold} Gold `;
        if (quest.rewards.items && quest.rewards.items.length > 0) rewardText += `Items: ${quest.rewards.items.join(', ')} `;
        canvasContext.fillStyle = "#fff";
        canvasContext.font = 'italic 12px Arial';
        canvasContext.textAlign = "left";
        canvasContext.textBaseline = "top";
        canvasContext.fillText(rewardText, x + padding, y + height - rewardHeight / 2 - padding);
    }
};

export default (canvasContext, canvasW, canvasH, mousePos) => {
    // Clean up old click events before drawing
    for (const key in questClickEvents) {
        removeClickEvent(questClickEvents[key]);
        delete questClickEvents[key];
    }

    // Draw in-progress quests with buttons
    for (let i = 0; i < playerInstance.questsInProgress.length; i++) {
        drawQuest(canvasContext, playerInstance.questsInProgress[i], 50, 150 + i * 200, 300, i, false);
    }
};