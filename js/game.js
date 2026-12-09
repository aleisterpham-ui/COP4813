
document.addEventListener("DOMContentLoaded", function () {
    const board = document.getElementById("gameBoard");
    const programQueue = document.getElementById("programQueue");
    const status = document.getElementById("gameStatus");

    const levelValue = document.getElementById("levelValue");
    const scoreValue = document.getElementById("scoreValue");
    const commandCount = document.getElementById("commandCount");
    const missionTitle = document.getElementById("missionTitle");
    const missionDescription = document.getElementById("missionDescription");

    const forwardButton = document.getElementById("forwardButton");
    const leftButton = document.getElementById("leftButton");
    const rightButton = document.getElementById("rightButton");
    const runButton = document.getElementById("runButton");
    const clearButton = document.getElementById("clearButton");
    const resetButton = document.getElementById("resetButton");
    const nextButton = document.getElementById("nextButton");

    const directions = [
        { x: 0, y: -1, symbol: "↑" },
        { x: 1, y: 0, symbol: "→" },
        { x: 0, y: 1, symbol: "↓" },
        { x: -1, y: 0, symbol: "←" }
    ];

    // Each mission has a different map and difficulty.
    const missions = [
        {
            title: "Mission 1: First Contact",
            description: "Collect the sample and reach the flag. Avoid the rocks!",
            size: 5,
            start: { x: 0, y: 4, direction: 1 },
            sample: { x: 2, y: 4 },
            goal: { x: 4, y: 1 },
            rocks: [
                { x: 3, y: 4 },
                { x: 1, y: 2 },
                { x: 3, y: 3 }
            ]
        },
        {
            title: "Mission 2: Rocky Valley",
            description: "Find a safe route through the rocks, collect the sample, and reach the flag.",
            size: 6,
            start: { x: 0, y: 5, direction: 1 },
            sample: { x: 3, y: 3 },
            goal: { x: 5, y: 0 },
            rocks: [
                { x: 1, y: 5 },
                { x: 1, y: 4 },
                { x: 2, y: 4 },
                { x: 4, y: 3 },
                { x: 4, y: 2 },
                { x: 2, y: 2 },
                { x: 3, y: 1 }
            ]
        },
        {
            title: "Mission 3: Mars Explorer",
            description: "Complete the final challenge by planning a route around the obstacles.",
            size: 7,
            start: { x: 0, y: 6, direction: 1 },
            sample: { x: 3, y: 4 },
            goal: { x: 6, y: 0 },
            rocks: [
                { x: 1, y: 6 },
                { x: 1, y: 5 },
                { x: 2, y: 5 },
                { x: 4, y: 4 },
                { x: 4, y: 3 },
                { x: 2, y: 3 },
                { x: 5, y: 2 },
                { x: 5, y: 1 },
                { x: 3, y: 1 }
            ]
        }
    ];

    let currentLevel = 0;
    let score = 0;
    let rover;
    let sampleCollected = false;
    let missionComplete = false;
    let running = false;
    let commands = [];

    const awardedLevels = new Set();

    function samePosition(a, b) {
        return a.x === b.x && a.y === b.y;
    }

    function getMission() {
        return missions[currentLevel];
    }

    function setStatus(message) {
        status.textContent = message;
    }

    function updateControls() {
        const locked = running || missionComplete;

        forwardButton.disabled = locked || commands.length >= 35;
        leftButton.disabled = locked || commands.length >= 35;
        rightButton.disabled = locked || commands.length >= 35;

        runButton.disabled = locked || commands.length === 0;
        clearButton.disabled = running || missionComplete || commands.length === 0;
        resetButton.disabled = running;

        nextButton.disabled =
            running ||
            !missionComplete ||
            currentLevel === missions.length - 1;
    }

    function drawBoard() {
        const mission = getMission();

        board.replaceChildren();
        board.style.setProperty("--grid-size", mission.size);

        for (let y = 0; y < mission.size; y++) {
            for (let x = 0; x < mission.size; x++) {
                const position = { x: x, y: y };

                const cell = document.createElement("div");
                cell.className = "rover-cell";

                if (samePosition(position, rover)) {
                    cell.classList.add("rover-player");
                    cell.textContent = "🤖" + directions[rover.direction].symbol;
                } else if (
                    mission.rocks.some(function (rock) {
                        return samePosition(position, rock);
                    })
                ) {
                    cell.classList.add("rover-rock");
                    cell.textContent = "🪨";
                } else if (
                    !sampleCollected &&
                    samePosition(position, mission.sample)
                ) {
                    cell.classList.add("rover-sample");
                    cell.textContent = "🔬";
                } else if (samePosition(position, mission.goal)) {
                    cell.classList.add("rover-goal");
                    cell.textContent = "🏁";
                }

                cell.title = "Row " + (y + 1) + ", Column " + (x + 1);
                board.appendChild(cell);
            }
        }
    }

    function renderProgram() {
        programQueue.replaceChildren();

        if (commands.length === 0) {
            const message = document.createElement("p");
            message.textContent = "No commands added yet.";
            programQueue.appendChild(message);
        }

        commands.forEach(function (command, index) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "rover-command";

            const names = {
                F: "Forward",
                L: "Turn Left",
                R: "Turn Right"
            };

            button.textContent =
                (index + 1) + ". " + names[command] + " ×";

            button.title = "Click to remove this command";
            button.disabled = running || missionComplete;

            button.addEventListener("click", function () {
                commands.splice(index, 1);
                renderProgram();
                updateControls();
            });

            programQueue.appendChild(button);
        });

        commandCount.textContent = String(commands.length);
        updateControls();
    }

    function addCommand(command) {
        if (running || missionComplete) {
            return;
        }

        if (commands.length >= 35) {
            setStatus("Maximum of 35 commands reached.");
            return;
        }

        commands.push(command);
        renderProgram();

        setStatus("Command added. Build your program and click Run Program.");
    }

    function resetRover() {
        const start = getMission().start;

        rover = {
            x: start.x,
            y: start.y,
            direction: start.direction
        };

        sampleCollected = false;
        missionComplete = false;

        drawBoard();
    }

    function loadMission() {
        const mission = getMission();
        status.classList.remove("mission-success");
        commands = [];
        running = false;

        resetRover();

        missionTitle.textContent = mission.title;
        missionDescription.textContent = mission.description;
        levelValue.textContent = String(currentLevel + 1);
        scoreValue.textContent = String(score);

        renderProgram();
        setStatus("Mission ready! Build your commands to begin.");
    }

    function moveForward() {
        const direction = directions[rover.direction];

        const next = {
            x: rover.x + direction.x,
            y: rover.y + direction.y
        };

        const mission = getMission();

        if (
            next.x < 0 ||
            next.y < 0 ||
            next.x >= mission.size ||
            next.y >= mission.size
        ) {
            return "The rover reached the edge of the map!";
        }

        const hitRock = mission.rocks.some(function (rock) {
            return samePosition(next, rock);
        });

        if (hitRock) {
            return "The rover hit a rock! Change your program and try again.";
        }

        rover.x = next.x;
        rover.y = next.y;

        if (
            !sampleCollected &&
            samePosition(rover, mission.sample)
        ) {
            sampleCollected = true;
            setStatus("Scientific sample collected! Now reach the flag.");
        }

        return null;
    }

    function finishMission() {
        missionComplete = true;
        status.classList.add("mission-success");

        let points = 0;

        if (!awardedLevels.has(currentLevel)) {
            points = 100 + Math.max(0, 40 - commands.length * 2);
            score += points;
            awardedLevels.add(currentLevel);
        }

        scoreValue.textContent = String(score);

        if (currentLevel === missions.length - 1) {
            setStatus(
                "All missions completed! Final score: " + score + " points."
            );
        } else {
            setStatus(
                "Mission complete! +" + points +
                " points. Click Next Mission to continue."
            );
        }
    }

    function delay(milliseconds) {
        return new Promise(function (resolve) {
            setTimeout(resolve, milliseconds);
        });
    }

    async function runProgram() {
        if (running || missionComplete || commands.length === 0) {
            return;
        }

        running = true;
        resetRover();
        running = true;
        renderProgram();

        setStatus("Program running...");

        for (let index = 0; index < commands.length; index++) {
            await delay(400);

            const command = commands[index];
            // Highlight the command currently being executed.
const commandButtons =
    programQueue.querySelectorAll(".rover-command");

commandButtons.forEach(function (button, buttonIndex) {
    button.classList.toggle("executing", buttonIndex === index);
});

            if (command === "L") {
                rover.direction = (rover.direction + 3) % 4;
            } else if (command === "R") {
                rover.direction = (rover.direction + 1) % 4;
            } else if (command === "F") {
                const error = moveForward();

                if (error) {
                    running = false;
                    drawBoard();
                    renderProgram();
                    setStatus(error);
                    return;
                }
            }

            drawBoard();

            if (
                sampleCollected &&
                samePosition(rover, getMission().goal)
            ) {
                finishMission();
                break;
            }
        }

        running = false;
        renderProgram();

        if (!missionComplete) {
            setStatus(
                "Program finished. Mission incomplete. " +
                "Adjust your commands and try again."
            );
        }
    }

    forwardButton.addEventListener("click", function () {
        addCommand("F");
    });

    leftButton.addEventListener("click", function () {
        addCommand("L");
    });

    rightButton.addEventListener("click", function () {
        addCommand("R");
    });

    runButton.addEventListener("click", runProgram);

    clearButton.addEventListener("click", function () {
        commands = [];
        renderProgram();
        setStatus("Commands cleared.");
    });

    resetButton.addEventListener("click", function () {
        loadMission();
    });

    nextButton.addEventListener("click", function () {
        if (
            missionComplete &&
            currentLevel < missions.length - 1
        ) {
            currentLevel++;
            loadMission();
        }
    });

    loadMission();
});
