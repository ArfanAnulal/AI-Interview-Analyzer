const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');
const componentsDir = path.join(srcDir, 'components', 'ui');

console.log(`Source dir: ${srcDir}`);
console.log(`Components dir: ${componentsDir}`);

function getAllFiles(dirPath, arrayOfFiles) {
    try {
        let files = fs.readdirSync(dirPath);

        arrayOfFiles = arrayOfFiles || [];

        files.forEach(function (file) {
            const fullPath = path.join(dirPath, file);
            try {
                if (fs.statSync(fullPath).isDirectory()) {
                    arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
                } else {
                    arrayOfFiles.push(fullPath);
                }
            } catch (err) {
                console.warn(`Skipping file/dir ${fullPath}: ${err.message}`);
            }
        });
    } catch (err) {
        console.warn(`Skipping directory ${dirPath}: ${err.message}`);
    }

    return arrayOfFiles;
}

try {
    const allSrcFiles = getAllFiles(srcDir, []);
    console.log(`Found ${allSrcFiles.length} source files.`);

    let uiComponents = [];
    try {
        if (fs.existsSync(componentsDir)) {
            uiComponents = fs.readdirSync(componentsDir).filter(file => file.endsWith('.tsx') || file.endsWith('.ts'));
            console.log(`Found ${uiComponents.length} UI components.`);
        } else {
            console.error("Components directory does not exist!");
            process.exit(1);
        }
    } catch (e) {
        console.error("Could not read components dir:", e);
        process.exit(1);
    }

    const unusedComponents = [];

    uiComponents.forEach(componentFile => {
        const componentName = path.basename(componentFile, path.extname(componentFile));
        // Regex matches import ending with /componentName or /componentName" or /componentName'
        const importRegex = new RegExp(`['"][^'"]*[\/\\\\]${componentName}['"]`);

        let isUsed = false;

        for (const file of allSrcFiles) {
            if (path.basename(file) === componentFile) continue;

            const content = fs.readFileSync(file, 'utf8');
            if (importRegex.test(content)) {
                isUsed = true;
                break;
            }
        }

        if (!isUsed) {
            unusedComponents.push(componentFile);
        }
    });

    console.log("\nUnused UI Components:");
    if (unusedComponents.length === 0) {
        console.log("None");
    } else {
        unusedComponents.forEach(c => console.log(`- ${c}`));
    }

} catch (e) {
    console.error("Fatal error:", e);
}
