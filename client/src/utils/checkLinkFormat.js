// check whether the user has put any link and its condidition 
export function checkLinkFormat(str){
    const format = /\[(.*?)\]\((.*?)\)/g;
    let match;

    while((match = format.exec(str)) !== null) {
        const text = match[1].trim();
        // console.log(text);
        const url = match[2].trim();
        // console.log(url);
        if (!text || !/^https?:\/\//.test(url))
            return false;
    }

    // console.log(str.match(format))
    if (!str.match(format) && (str.includes("[") || str.includes("]") || str.includes("(") || str.includes(")"))) 
        return false;

    return true;

}