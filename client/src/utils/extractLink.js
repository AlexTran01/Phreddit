export function extractLink(str){
    const format = /\[(.*?)\]\((.*?)\)/g;
    let match;
    const inputAr = [];
    let lastIndex = 0;

    while((match = format.exec(str)) !== null){
        // Push text
        if (match.index > lastIndex) {
            inputAr.push({ type: "text", content: str.slice(lastIndex, match.index) });
        }

        // Push link
        inputAr.push({ type: "link", text: match[1].trim(), url: match[2].trim() });

        lastIndex = format.lastIndex;
    }

    // Push remaining text 
    if (lastIndex < str.length) {
        inputAr.push({ type: "text", content: str.slice(lastIndex) });
    }

    return inputAr;
}