import { compileVars } from '../compiler/compileVarSection';
import javascriptGenerator from '../javascriptGenerator';
import registerBlock from '../register';
import Blockly from 'blockly/core';

const categoryPrefix = 'events_';
const categoryColor = '#FFBF00';

function register() {
    // function
    Blockly.Blocks[`${categoryPrefix}func`] = {
        init: function () {
            this.appendDummyInput(`TEXT_INPUTS`)
                .appendField(`function`)
                .appendField(new Blockly.FieldTextInput(`id`),
                    `ID`);
            this.appendDummyInput(`DUMMY`);
            this.appendStatementInput(`FUNC`);
            this.jsonInit({
                nextStatement: null,
                inputsInline: true,
                colour: categoryColor,
                mutator: `${categoryPrefix}func_mutator`
            });
            this.getVars = {};

            this.ensureParameterReporter = () => {
                for (let i = 1; this.getInput(`ITEM${i}`); i++) {
                    const itemInput = this.getInput(`ITEM${i}`);
                    if (!itemInput.connection.targetBlock()) {
                        const reporter = this.workspace.newBlock(`${categoryPrefix}func_parameter`);
                        reporter.initSvg();
                        reporter.render();
                        reporter.setFieldValue(i, "INDEX");

                        itemInput.connection.connect(reporter.outputConnection);
                    }
                }
            }

            setTimeout(async () => {
                await this.ensureParameterReporter();
            }, 1);

            this._workspaceChangeEvent = async (event) => {
                (async (blocklyThis) => {
                    for (let i = 1; this.getInput(`ITEM${i}`); i++) {
                        if (event.type === Blockly.Events.BLOCK_MOVE || event.type === Blockly.Events.BLOCK_DELETE) {
                            while (blocklyThis.workspace && blocklyThis.rendered && !blocklyThis.isDisposed_ && (!blocklyThis.getInput(`ITEM${i}`) || !blocklyThis.getInput(`ITEM${i}`).connection)) {
                                await new Promise(resolve => setTimeout(resolve, 10))
                            }
                            const keyInput = blocklyThis.getInput(`ITEM${i}`);
                            if (!keyInput.connection.targetBlock()) {
                                blocklyThis.ensureParameterReporter();
                            }
                        }
                        if (event.type === Blockly.Events.BLOCK_MOVE && event.newParentId === blocklyThis.id && event.inputName === `ITEM${i}`) {
                            while (blocklyThis.workspace && blocklyThis.rendered && !blocklyThis.isDisposed_ && (!blocklyThis.getInput(`ITEM${i}`) || !blocklyThis.getInput(`ITEM${i}`).connection)) {
                                await new Promise(resolve => setTimeout(resolve, 10))
                            }
                            const connectedBlock = blocklyThis.getInput(`ITEM${i}`).connection.targetBlock();
                            if (connectedBlock && connectedBlock.type !== `${categoryPrefix}func_parameter`) {
                                connectedBlock.unplug();
                            }
                        }
                    }
                })(this)
            }

            this.workspace.addChangeListener(this._workspaceChangeEvent);
        },
        destroy: function (healStack) {
            if (this.isInFlyout || this.isInMutator || this.isInsertionMarker()) {
                return;
            }
            if (this._workspaceChangeEvent) {
                this.workspace.removeChangeListener(this._workspaceChangeEvent);
                this._workspaceChangeEvent = null;
            }
            for (let i = 1; this.getInput(`ITEM${i}`); i++) {
                const itemInput = this.getInput(`ITEM${i}`);
                if (itemInput && itemInput.connection.targetBlock()) {
                    itemInput.connection.targetBlock().dispose(healStack);
                    Blockly.BlockSvg.prototype.dispose.call(this, itemInput);
                    if (itemInput.connection?.shadowDom) {
                        const shadowBlock = itemInput.connection.targetBlock();
                        if (shadowBlock) {
                            shadowBlock.dispose(healStack);
                        }
                    }
                }
                try {
                    Blockly.BlockSvg.prototype.dispose.call(this, itemInput);
                    this.removeInput(`ITEM${i}`, true);
                    this.workspace.resize();
                    this.workspace.render();
                } catch {
                    // do nothing
                }
            }
            Blockly.BlockSvg.prototype.dispose.call(this, healStack);
            this.workspace.resize();
            this.workspace.render();
        }
    }
    javascriptGenerator.forBlock[`${categoryPrefix}func`] = (block) => {
        const ID = block.getFieldValue('ID')
        const FUNC = javascriptGenerator.statementToCode(block, 'FUNC');
        let parameters = ``;
        for (let i = 1; block.getInput(`ITEM${i}`); i++) {
            if (i === 1) {
                parameters += block.getVars[`ITEM${i}`]
            } else {
                parameters += `, ` + block.getVars[`ITEM${i}`]
            }
        }
        
        const code = `async function ${ID}(${parameters}) { ${FUNC} }`;
        return `${code}\n`;
    }
    registerBlock(`${categoryPrefix}func_parameter`, {
        message0: 'parameter %1',
        args0: [
            {
                "type": "field_number",
                "name": "INDEX",
            },
        ],
        output: ["Number", "parameter"],
        colour: categoryColor,
    }, (block) => {
        let parent = block.getSurroundParent();
        while (parent && parent.type !== `${categoryPrefix}func`) {
            parent = parent.getSurroundParent();
        }

        const INDEX = block.getFieldValue('INDEX');
        const keyVar = (parent && parent.getVars[`ITEM${Number(INDEX)}`]) || `ITEM${Number(INDEX)}`;

        return [keyVar, javascriptGenerator.ORDER_ATOMIC];
    });
    registerBlock(`${categoryPrefix}func_mutator_function`, {
        message0: 'function',
        args0: [],
        nextStatement: null,
        inputsInline: true,
        enableContextMenu: false,
        colour: categoryColor,
    }, (block) => {})
    registerBlock(`${categoryPrefix}func_mutator_parameter`, {
        message0: 'parameter',
        args0: [],
        previousStatement: null,
        nextStatement: null,
        inputsInline: true,
        colour: categoryColor,
    }, (block) => {})

    // setInterval
    registerBlock(`${categoryPrefix}interval`, {
        message0: 'every %1 seconds do %2 %3',
        args0: [
            {
                "type": "input_value",
                "name": "TIME",
                "check": "Number"
            },
            {
                "type": "input_dummy"
            },
            {
                "type": "input_statement",
                "name": "BLOCKS"
            }
        ],
        inputsInline: true,
        colour: categoryColor,
    }, (block) => {
        const TIME = javascriptGenerator.valueToCode(block, 'TIME', javascriptGenerator.ORDER_ATOMIC);
        const BLOCKS = javascriptGenerator.statementToCode(block, 'BLOCKS');
        const code = `setInterval(async () => { ${BLOCKS} }, (${TIME} * 1000));`;
        return `${code}\n`;
    })
    // setTimeout
    registerBlock(`${categoryPrefix}timeout`, {
        message0: 'in %1 seconds do %2 %3',
        args0: [
            {
                "type": "input_value",
                "name": "TIME",
                "check": "Number"
            },
            {
                "type": "input_dummy"
            },
            {
                "type": "input_statement",
                "name": "BLOCKS"
            }
        ],
        previousStatement: null,
        nextStatement: null,
        inputsInline: true,
        colour: categoryColor,
    }, (block) => {
        const TIME = javascriptGenerator.valueToCode(block, 'TIME', javascriptGenerator.ORDER_ATOMIC);
        const BLOCKS = javascriptGenerator.statementToCode(block, 'BLOCKS');
        const code = `setTimeout(async () => { ${BLOCKS} }, (${TIME} * 1000));`;
        return `${code}\n`;
    })
    // run always
    registerBlock(`${categoryPrefix}always`, {
        message0: 'when a tick ends do %1 %2',
        args0: [
            {
                "type": "input_dummy"
            },
            {
                "type": "input_statement",
                "name": "BLOCKS"
            }
        ],
        inputsInline: true,
        colour: categoryColor,
    }, (block) => {
        const BLOCKS = javascriptGenerator.statementToCode(block, 'BLOCKS');
        const code = `while (true) { ${BLOCKS} await new Promise(resolve => setTimeout(resolve, 0)) };`;
        return `${code}\n`;
    })

    const events_join_mutator = {
        itemCount_: 0,

        mutationToDom: function () {
            if (!this.itemCount_ && !this.itemCount_) {
                return null;
            }

            const container = Blockly.utils.xml.createElement('mutation');
            if (this.itemCount_) {
              container.setAttribute('item', String(this.itemCount_));
            }
            return container;
        },

        domToMutation: function (xmlElement) {
            this.itemCount_ = parseInt(xmlElement.getAttribute('item'));
            this.rebuildShape_()
        },

        decompose: function (workspace) {
            const containerBlock = workspace.newBlock(`${categoryPrefix}func_mutator_function`);
            containerBlock.initSvg();
            let connection = containerBlock.nextConnection;

            for (let i = 1; i <= this.itemCount_; i++) {
                const itemBlock = workspace.newBlock(`${categoryPrefix}func_mutator_parameter`);
                itemBlock.initSvg()
                connection.connect(itemBlock.previousConnection);
                connection = itemBlock.nextConnection;
            }

            return containerBlock
        },

        compose: function (containerBlock) {
            let clauseBlock = containerBlock.nextConnection.targetBlock();

            this.itemCount_ = 0;

            const valueConnections = [null]

            while (clauseBlock) {
                if (clauseBlock.isInsertionMarker()) {
                    clauseBlock = clauseBlock.getNextBlock()
                    continue;
                }

                switch (clauseBlock.type) {
                    case `${categoryPrefix}func_mutator_parameter`:
                        this.itemCount_++;
                        valueConnections.push(clauseBlock.valueConnection_);
                        break;
                }

                clauseBlock = clauseBlock.getNextBlock();
            }

            this.updateShape_()

            this.reconnectChildBlocks_(valueConnections)
        },

        saveConnections: function (containerBlock) {
            let clauseBlock = containerBlock.nextConnection.targetBlock();
            let i = 1;
            while (clauseBlock) {
                if (clauseBlock.isInsertionMarker()) {
                    clauseBlock = clauseBlock.getNextBlock()
                    continue;
                }

                switch (clauseBlock.type) {
                    case `${categoryPrefix}func_mutator_parameter`:
                        const inputBool = this.getInput(`ITEM${i}`);
                        clauseBlock.valueConnection_ = inputBool && inputBool.connection.targetConnection;
                        i++;
                        break;
                }

                clauseBlock = clauseBlock.getNextBlock();
            }
        },

        rebuildShape_: function () {
            const valueConnections = [null]

            for (let i = 1; this.getInput(`ITEM${i}`); i++) {
                valueConnections.push(this.getInput(`ITEM${i}`).connection.targetConnection);
            }

            this.updateShape_()
            this.reconnectChildBlocks_(
                valueConnections,
            );
        },

        updateShape_: function () {
            this.ensureParameterReporter();
            //remove all
            for (let i = 1; this.getInput(`ITEM${i}`); i++) {
                this.removeInput(`ITEM${i}`, true)
                delete(this.getVars[`ITEM${i}`])
            }
            const idValue = this.getFieldValue('ID')
            this.removeInput(`TEXT_INPUTS`)
            if (this.getInput(`FUNC`) && this.getInput(`FUNC`).connection && this.getInput(`FUNC`).connection.isConnected()) this.getInput(`FUNC`).connection.disconnect();
            this.removeInput(`DUMMY`)
            this.removeInput(`FUNC`)

            //rebuild
            this.appendDummyInput(`TEXT_INPUTS`)
                .appendField(`function`)
                .appendField(new Blockly.FieldTextInput(idValue),
                    `ID`)
            for (let i = 1; i <= this.itemCount_; i++) {
                this.appendValueInput(`ITEM${i}`)
                this.getVars[`ITEM${i}`] = compileVars.new()
            }
            this.appendDummyInput(`DUMMY`)
            this.appendStatementInput(`FUNC`)
        },
        reconnectChildBlocks_: function (
            valueConnections,
        ) {
            for (let i = 1; i <= this.itemCount_; i++) {
                Blockly.Mutator.reconnect(valueConnections[i], this, `ITEM${i}`)
            }
        }
    }

    Blockly.Extensions.unregister(`${categoryPrefix}func_mutator`)
    Blockly.Extensions.registerMutator(
        `${categoryPrefix}func_mutator`,
        events_join_mutator,
        null,
        [`${categoryPrefix}func_mutator_parameter`],
    );
}

export default register;
