import { writeFileSync } from "node:fs";

type Color = "red" | "blue" | "green";

const colorCodes: Record<Color, string> = {
    red: "#c03a2b",
    blue: "#3498db",
    green: "#25af60",
};

const renderBlock = (color: Color, text: string): string =>
    "<svg width=\"80\" height=\"100\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 80 100\">" +
    `<rect width="80" height="80" fill="${colorCodes[color]}"></rect>` +
    "<text x=\"40\" y=\"40\" font-family=\"Arial\" font-size=\"20\" fill=\"white\" text-anchor=\"middle\" alignment-baseline=\"middle\">" +
    `${text}</text></svg>`;

const blocks: { letter: string; size: number; color: Color }[] = [
    { letter: "P", size: 12, color: "red" },
    { letter: "M", size: 5, color: "blue" },
    { letter: "L", size: 3, color: "green" },
    { letter: "S", size: 9, color: "red" },
    { letter: "A", size: 6, color: "blue" },
];

for (const { letter, size, color } of blocks) {
    for (let index = 0; index < size; index++) {
        writeFileSync(
            `.readme/images/${letter.toLowerCase()}${index}.svg`,
            renderBlock(color, `${letter}[${index}]`),
        );
    }
}
