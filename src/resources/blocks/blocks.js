import javascriptGenerator from '../javascriptGenerator';
import registerBlock from '../register';
import Blockly from 'blockly/core'

const categoryPrefix = 'blocks_';
const categoryColor = '#FF6680';

function register() {
    // create dem blocks!!!
    registerBlock(`${categoryPrefix}create`, {
        message0: 'create block %1 id: %2 %3 text: %4 %5 type: %6 %7 hide from palette?: %8 %9 inputs: %10 %11 function: %12 %13',
        args0: [
            {
                "type": "input_dummy"
            },
            {
                "type": "field_input",
                "name": "ID",
                "text": "id",
                "spellcheck": false
            },
            {
                "type": "input_dummy"
            },
            {
                "type": "field_input",
                "name": "TEXT",
                "text": "text",
                "spellcheck": false
            },
            {
                "type": "input_dummy"
            },
            {
                "type": "field_dropdown",
                "name": "TYPE",
                "options": [
                    [ "block", "BLOCK," ],
                    [ "reporter", "REPORTER," ],
                    [ "boolean", "BOOLEAN," ],
                    [ "cap", "BLOCK,\nisTerminal: true," ],
                ]
            },
            {
                "type": "input_dummy"
            },
            {
                "type": "input_value",
                "name": "CONDITION",
                "check": "Boolean"
            },
            {
                "type": "input_dummy"
            },
            {
                "type": "input_dummy"
            },
            {
                "type": "input_statement",
                "name": "INPUTS",
                "check": "BlockInput"
            },
            {
                "type": "input_dummy"
            },
            {
                "type": "input_statement",
                "name": "FUNC"
            }
        ],
        nextStatement: null,
        inputsInline: false,
        colour: categoryColor,
    }, (block) => {
        const ID = block.getFieldValue('ID')
        const TEXT = block.getFieldValue('TEXT')
        const TYPE = block.getFieldValue('TYPE')
        const CONDITION = javascriptGenerator.valueToCode(block, 'CONDITION', javascriptGenerator.ORDER_ATOMIC);
        const INPUTS = javascriptGenerator.statementToCode(block, 'INPUTS');
        const FUNC = javascriptGenerator.statementToCode(block, 'FUNC');
        
        const code = `blocks.push({
            opcode: \`${ID}\`,
            type: dinoBuilder.BlockType.${TYPE}
            text: \`${TEXT}\`,
            hideFromPalette: ${CONDITION ?? false},
            arguments: { ${INPUTS} },
            returns: (block, javascriptGenerator) => { ${FUNC} }
        });`;
        return `${code}\n`;
    })

    // create dem inputss!!!
    registerBlock(`${categoryPrefix}input`, {
        message0: 'create input %1 id: %2 %3 type: %4 %5 accept reporters: %6 %7 check (only works with accept reporters to true): %8',
        args0: [
            {
                "type": "input_dummy"
            },
            {
                "type": "field_input",
                "name": "ID",
                "text": "ID",
                "spellcheck": false
            },
            {
                "type": "input_dummy"
            },
            {
                "type": "field_dropdown",
                "name": "TYPE",
                "options": [
                    [ "string", "STRING" ],
                    [ "number", "NUMBER" ],
                    [ "color", "COLOR" ],
                    [ "angle", "ANGLE" ],
                    [ "empty", "EMPTY" ],
                ]
            },
            {
                "type": "input_dummy"
            },
            {
                "type": "field_dropdown",
                "name": "ARCONDITION",
                "options": [
                    [ "false", "false" ],
                    [ "true", "true" ],
                ]
            },
            {
                "type": "input_dummy"
            },
            {
                "type": "field_input",
                "name": "CHECK",
                "text": "null",
                "spellcheck": false
            }
        ],
        nextStatement: "BlockInput",
        previousStatement: "BlockInput",
        inputsInline: false,
        colour: categoryColor,
    }, (block) => {
        const ID = block.getFieldValue('ID')
        const TYPE = block.getFieldValue('TYPE')
        const ARCONDITION = block.getFieldValue('ARCONDITION')
        const CHECK = block.getFieldValue('CHECK')
        
        const code = `"${ID}": {
            type: dinoBuilder.ArgumentType.${TYPE}, ${ARCONDITION === "true" ? `
            check: ${CHECK},`: ''}
            "acceptReporters": ${ARCONDITION}
        },`;
        return `${code}\n`;
    })

    registerBlock(`${categoryPrefix}menu`, {
        message0: 'create menu input %1 id: %2 %3 menu: %4',
        args0: [
            {
                "type": "input_dummy"
            },
            {
                "type": "field_input",
                "name": "ID",
                "text": "ID",
                "spellcheck": false
            },
            {
                "type": "input_dummy"
            },
            {
                "type": "field_input",
                "name": "MENU",
                "text": "ID",
                "spellcheck": false
            },
        ],
        nextStatement: "BlockInput",
        previousStatement: "BlockInput",
        inputsInline: false,
        colour: categoryColor,
    }, (block) => {
        const ID = block.getFieldValue('ID')
        const MENU = block.getFieldValue('MENU')
        
        const code = `"${ID}": {
            type: Scratch.ArgumentType.STRING,
            menu: '${MENU}'
        },`;
        return `${code}\n`;
    })

    // get input
    registerBlock(`${categoryPrefix}get`, {
        message0: 'get %1 %2 arg. type: %3 %4 arg. accepts reporters?: %5',
        args0: [
            {
                "type": "field_input",
                "name": "NAME",
                "text": "INPUTID",
                "spellcheck": false
            },
            {
                "type": "input_dummy"
            },
            {
                "type": "field_dropdown",
                "name": "TYPE",
                "options": [
                    [ "string", "STRING" ],
                    [ "number", "NUMBER" ],
                    [ "color", "COLOR" ],
                    [ "angle", "ANGLE" ],
                    [ "empty", "EMPTY" ],
                ]
            },
            {
                "type": "input_dummy"
            },
            {
                "type": "field_dropdown",
                "name": "ARCONDITION",
                "options": [
                    [ "false", "false" ],
                    [ "true", "true" ],
                ]
            },
        ],
        output: null,
        inputsInline: false,
        colour: categoryColor
    }, (block) => {
        const NAME = block.getFieldValue('NAME')
        const TYPE = block.getFieldValue('TYPE')
        const ARCONDITION = block.getFieldValue('ARCONDITION')
        function defineArg(arg) {
            switch (arg) {
                default:
                case 'string':
                    return ['TEXT'];
                case 'number':
                    return ['NUM'];
                case 'color':
                    return ['COLOR'];
                case 'angle':
                    return ['NUM'];
            }
        }
        let code;
        if (ARCONDITION === 'false') {
            code = `block.getFieldValue("${NAME}")`
        }
        if (ARCONDITION === 'true') {
            code = `block.getInputTargetBlock("${NAME}").getFieldValue("${defineArg(TYPE)[0]}")`
        }
        if (ARCONDITION === 'true' && TYPE === 'EMPTY') {
            code = `javascriptGenerator.valueToCode(block, "${NAME}", javascriptGenerator.ORDER_ATOMIC)`
        }
        return [code, javascriptGenerator.ORDER_ATOMIC];
    })

    // return
    registerBlock(`${categoryPrefix}return`, {
        message0: 'return (code) %1',
        args0: [
            {
                "type": "input_value",
                "name": "VALUE",
            }
        ],
        previousStatement: null,
        inputsInline: true,
        colour: categoryColor,
    }, (block) => {
        let parent = block.getParent();
        while (parent && parent.type !== `${categoryPrefix}create`) {
            parent = parent.getParent();
        }
        const getFieldType = parent.getFieldValue('TYPE')
        const VALUE = javascriptGenerator.valueToCode(block, 'VALUE', javascriptGenerator.ORDER_ATOMIC);
        let returnCode;

        if (getFieldType == "REPORTER," || getFieldType == "BOOLEAN,") {
            returnCode = `[${VALUE || ''}, javascriptGenerator.ORDER_ATOMIC]`
        } else {
            returnCode = `${VALUE || ''}`
        }
        
        const code = `return ${returnCode}`;
        return `${code}\n`;
    })

    // gap
    registerBlock(`${categoryPrefix}gap`, {
        message0: 'create gap %1 gap height: %2',
        args0: [
            {
                "type": "input_dummy"
            },
            {
                "type": "field_number",
                "name": "HEIGHT",
                "value": "48"
            },
        ],
        inputsInline: false,
        colour: categoryColor,
    }, (block) => {
        const HEIGHT = block.getFieldValue('HEIGHT')
        const code = `blocks.push({
            blockType: dinoBuilder.BlockType.XML,
            xml: \`<sep gap='${HEIGHT}'/>\`,
        });`;
        return `${code}\n`;
    })
}
export default register;
