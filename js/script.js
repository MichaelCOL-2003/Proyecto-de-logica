function getVariables(expr) {
    const vars = expr.match(/[a-z]/g);
    return [...new Set(vars)];
}

function generateCombinations(n) {
    let result = [];
    for (let i = 0; i < Math.pow(2, n); i++) {
        let row = [];
        for (let j = n - 1; j >= 0; j--) {
            row.push((i >> j) & 1);
        }
        result.push(row);
    }
    return result;
}

// 🔥 Traducir símbolos
function normalize(expr) {
    return expr
        .replace(/~/g, "!")
        .replace(/∧/g, "&&")
        .replace(/∨/g, "||")
        .replace(/→/g, "->")
        .replace(/↔/g, "<->")
        .replace(/↑/g, "NAND")
        .replace(/↓/g, "NOR")
        .replace(/⊕/g, "^");
}

// 🔥 Evaluador lógico
function evaluate(expr, vars, values) {

    expr = normalize(expr);

    vars.forEach((v, i) => {
        expr = expr.replace(new RegExp(`\\b${v}\\b`, 'g'), values[i] ? 'true' : 'false');
    });

    function solve(exp) {

        while (exp.includes("(")) {
            exp = exp.replace(/\(([^()]+)\)/g, (_, sub) => solve(sub));
        }

        exp = exp.replace(/!true/g, "false");
        exp = exp.replace(/!false/g, "true");

        // NAND
        exp = exp.replace(/true\s*NAND\s*true/g, "false");
        exp = exp.replace(/true\s*NAND\s*false/g, "true");
        exp = exp.replace(/false\s*NAND\s*true/g, "true");
        exp = exp.replace(/false\s*NAND\s*false/g, "true");

        // NOR
        exp = exp.replace(/true\s*NOR\s*true/g, "false");
        exp = exp.replace(/true\s*NOR\s*false/g, "false");
        exp = exp.replace(/false\s*NOR\s*true/g, "false");
        exp = exp.replace(/false\s*NOR\s*false/g, "true");

        // AND
        exp = exp.replace(/true\s*&&\s*true/g, "true");
        exp = exp.replace(/true\s*&&\s*false/g, "false");
        exp = exp.replace(/false\s*&&\s*true/g, "false");
        exp = exp.replace(/false\s*&&\s*false/g, "false");

        // OR
        exp = exp.replace(/true\s*\|\|\s*true/g, "true");
        exp = exp.replace(/true\s*\|\|\s*false/g, "true");
        exp = exp.replace(/false\s*\|\|\s*true/g, "true");
        exp = exp.replace(/false\s*\|\|\s*false/g, "false");

        // XOR
        exp = exp.replace(/true\s*\^\s*true/g, "false");
        exp = exp.replace(/true\s*\^\s*false/g, "true");
        exp = exp.replace(/false\s*\^\s*true/g, "true");
        exp = exp.replace(/false\s*\^\s*false/g, "false");

        // →
        exp = exp.replace(/true\s*->\s*true/g, "true");
        exp = exp.replace(/true\s*->\s*false/g, "false");
        exp = exp.replace(/false\s*->\s*true/g, "true");
        exp = exp.replace(/false\s*->\s*false/g, "true");

        // ↔
        exp = exp.replace(/true\s*<->\s*true/g, "true");
        exp = exp.replace(/true\s*<->\s*false/g, "false");
        exp = exp.replace(/false\s*<->\s*true/g, "false");
        exp = exp.replace(/false\s*<->\s*false/g, "true");

        return exp;
    }

    try {
        return solve(expr) === "true" ? 1 : 0;
    } catch {
        return "Error";
    }
}

function generateTable() {
    const expr = document.getElementById("expression").value;

    const vars = getVariables(expr);
    const combos = generateCombinations(vars.length);

    let table = document.getElementById("truthTable");
    table.innerHTML = "";

    let header = "<tr>";
    vars.forEach(v => header += `<th>${v}</th>`);
    header += `<th>${expr}</th></tr>`;
    table.innerHTML += header;

    combos.forEach(values => {
        let row = "<tr>";
        values.forEach(v => row += `<td>${v}</td>`);
        row += `<td>${evaluate(expr, vars, values)}</td>`;
        row += "</tr>";
        table.innerHTML += row;
    });
}