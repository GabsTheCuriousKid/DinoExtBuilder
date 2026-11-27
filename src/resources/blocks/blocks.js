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

    registerBlock(`${categoryPrefix}createcap`, {
        message0: 'create cap block %1 id: %2 %3 text: %4 %5 inputs: %6 %7 function: %8 %9',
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
                "type": "input_statement",
                "name": "INPUTS",
                "check": "BlockInput"
            },
            {
                "type": "input_dummy"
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
        const INPUTS = javascriptGenerator.statementToCode(block, 'INPUTS');
        const FUNC = javascriptGenerator.statementToCode(block, 'FUNC');
        
        const code = `blocks.push({
            opcode: \`${ID}\`,
            blockType: Scratch.BlockType.COMMAND,
            text: \`${TEXT}\`,
            arguments: { ${INPUTS} },
            isTerminal: true,
            disableMonitor: true
        });
        Extension.prototype[\`${ID}\`] = async (args, util) => { ${FUNC} };`;
        return `${code}\n`;
    })

    registerBlock(`${categoryPrefix}createobject`, {
        message0: 'create object %1 id: %2 %3 text: %4 %5 type: %6 %7 hide from palette?: %8 function: %9 %10',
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
                    [ "label", "LABEL" ],
                    [ "button", "BUTTON" ],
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
                "type": "input_statement",
                "name": "FUNC"
            }
        ],
        nextStatement: null,
        inputsInline: false,
        colour: categoryColor,
    }, (block) => {
        const TEXT = block.getFieldValue('TEXT')
        const TYPE = block.getFieldValue('TYPE')
        const ID = TYPE === 'BUTTON' ? '\nopcode: \`' + block.getFieldValue('ID') + '\`,' : ''
        const CONDITION = javascriptGenerator.valueToCode(block, 'CONDITION', javascriptGenerator.ORDER_ATOMIC);
        const FUNC = TYPE === 'BUTTON' ? 'Extension.prototype[\`' + block.getFieldValue('ID') + '\`] = async (args, util) => { ' + javascriptGenerator.statementToCode(block, 'FUNC') + ' };' : '';
        
        const code = `blocks.push({${ID}
            blockType: Scratch.BlockType.${TYPE},
            hideFromPalette: ${!CONDITION.includes(`((value) =>
            typeof value === 'string' && (value === 'true' || value === 'false') ?
            value === 'true' :
            Boolean(value))(),`) ? CONDITION : false},
            text: \`${TEXT}\`,
        });
        ${FUNC}`;
        return `${code}\n`;
    })

    // create dem inputss!!!
    registerBlock(`${categoryPrefix}input`, {
        message0: 'create input %1 id: %2 %3 type: %4 %5 accept reporters: %6 %7 check: %8',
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
        inputsInline: true,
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
        if (ARCONDITION == 'false') {
            code = `block.getFieldValue(${NAME})`
        }
        if (ARCONDITION == 'true') {
            code = `block.getInputTargetBlock(""${NAME}").getFieldValue(${defineArg(TYPE)[0]})`
        }
        if (ARCONDITION == 'true' && TYPE == 'empty') {
            code = `javascriptGenerator.valueToCode(block, "${NAME}", javascriptGenerator.ORDER_ATOMIC)`
        }
        return [code, javascriptGenerator.ORDER_ATOMIC];
    })

    // get input
    registerBlock(`${categoryPrefix}currentSprite`, {
        message0: 'current sprite',
        args0: [],
        output: "Sprite",
        inputsInline: true,
        colour: categoryColor
    }, (block) => {
        return [`util.target`, javascriptGenerator.ORDER_ATOMIC];
    })

    // return
    registerBlock(`${categoryPrefix}return`, {
        message0: 'return %1',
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

    // call hat
    registerBlock(`${categoryPrefix}callhat`, {
        message0: 'call hat %1',
        args0: [
            {
                "type": "field_input",
                "name": "NAME",
                "text": "HATID",
                "spellcheck": false
            }
        ],
        previousStatement: null,
        nextStatement: null,
        inputsInline: true,
        colour: categoryColor,
    }, (block) => {
        const NAME = block.getFieldValue('NAME')
        const code = `Scratch.vm.runtime.startHats(\`\${Extension.prototype.getInfo().id}_${NAME}\`)`;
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
    // create dem blocks!!!
    registerBlock(`${categoryPrefix}penguinmodcreate`, {
        message0: 'create block %1 id: %2 %3 text: %4 %5 type: %6 %7 filter: %8 %9 hide from palette?: %10 disable monitor: %11 %12 color1: %13 %14 color2: %15 %16 color3: %17 %18 inputs: %19 %20 function: %21 %22',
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
                    [ "block", "COMMAND," ],
                    [ "reporter", "REPORTER," ],
                    [ "boolean", "BOOLEAN," ],
                    [ "hat", "EVENT," ],
                    [ "cap", "COMMAND,\nisTerminal: true," ],
                ]
            },
            {
                "type": "input_dummy"
            },
            {
                "type": "field_dropdown",
                "name": "FILTER",
                "options": [
                    [ "no filter", "" ],
                    [ "stage only", "\nfilter: [Scratch.TargetType.STAGE]" ],
                    [ "sprite only", "\nfilter: [Scratch.TargetType.SPRITE]" ],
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
                "type": "field_dropdown",
                "name": "DMCONDITION",
                "options": [
                    [ "false", "false" ],
                    [ "true", "true" ],
                ]
            },
            {
                "type": "input_dummy"
            },
            {
                "type": "field_colour_hsv_sliders",
                "name": "COLOR1",
                "colour": "#ff0000"
            },
            {
                "type": "input_dummy"
            },
            {
                "type": "field_colour_hsv_sliders",
                "name": "COLOR2",
                "colour": "#ff0000"
            },
            {
                "type": "input_dummy"
            },
            {
                "type": "field_colour_hsv_sliders",
                "name": "COLOR3",
                "colour": "#ff0000"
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
        colour: '#00C3FF',
    }, (block) => {
        const ID = block.getFieldValue('ID')
        const TEXT = block.getFieldValue('TEXT')
        const TYPE = block.getFieldValue('TYPE')
        const FILTER = block.getFieldValue('FILTER')
        const CONDITION = javascriptGenerator.valueToCode(block, 'CONDITION', javascriptGenerator.ORDER_ATOMIC) || false;
        const COLOR1 = block.getFieldValue('COLOR1')
        const COLOR2 = block.getFieldValue('COLOR2')
        const COLOR3 = block.getFieldValue('COLOR3')
        const INPUTS = javascriptGenerator.statementToCode(block, 'INPUTS');
        const FUNC = javascriptGenerator.statementToCode(block, 'FUNC');
        const DMCONDITION = (TYPE === 'REPORTER,' || TYPE === 'BOOLEAN,' ? block.getFieldValue('DMCONDITION') : true);
        
        const code = `blocks.push({
            opcode: \`${ID}\`,
            blockType: Scratch.BlockType.${TYPE}
            hideFromPalette: ${CONDITION},
            color1: \`${COLOR1}\`,
            color2: \`${COLOR2}\`,
            color3: \`${COLOR3}\`,
            text: \`${TEXT}\`,${FILTER}
            arguments: { ${INPUTS} },
            disableMonitor: ${DMCONDITION}
        });
        Extension.prototype[\`${ID}\`] = async (args, util) => { ${FUNC} };`;
        return `${code}\n`;
    })

    // return
    registerBlock(`${categoryPrefix}ispenguinmod`, {
        message0: 'is penguinmod?',
        args0: [],
        output: "Boolean",
        inputsInline: true,
        colour: '#00C3FF',
    }, (block) => {
        return [`(Scratch.extensions.isPenguinMod)`, javascriptGenerator.ORDER_ATOMIC];
    })
}
export default register;
