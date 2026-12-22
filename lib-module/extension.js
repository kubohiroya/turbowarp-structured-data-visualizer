import { barText, barSvg, parseValues } from './chart.js';
import { extensionConfig } from './config.js';
import definitions from './block-definitions.json' with { type: 'json' };
import japanese from './ja.json' with { type: 'json' };
const blockDefinitions = definitions.blocks;
const messageId = (opcode) => extensionConfig.id + '.' + opcode;
export class StructuredDataVisualizer {
    constructor(scratch) {
        this.scratch = scratch;
        scratch.translate.setup?.({
            ja: {
                [messageId('name')]: japanese.extensionName,
                ...Object.fromEntries(Object.entries(japanese.blocks).map(([opcode, value]) => [messageId(opcode), value.text]))
            }
        });
    }
    getInfo() {
        return {
            id: extensionConfig.id,
            name: this.scratch.translate({ id: messageId('name'), default: definitions.extensionName }),
            docsURI: extensionConfig.docsURI,
            blockIconURI: extensionConfig.blockIconURI,
            blocks: blockDefinitions.map((block) => this.toScratchBlock(block))
        };
    }
    arrayBars(args) {
        return barText(parseValues(this.scratch.Cast.toString(args.VALUES)));
    }
    arraySvg(args) {
        return barSvg(parseValues(this.scratch.Cast.toString(args.VALUES)));
    }
    toScratchBlock(block) {
        return {
            opcode: block.opcode,
            blockType: this.scratch.BlockType[block.blockType],
            text: this.scratch.translate({ id: messageId(block.opcode), default: block.text }),
            arguments: Object.fromEntries(Object.entries(block.arguments).map(([name, argument]) => [
                name,
                {
                    type: this.scratch.ArgumentType[argument.type],
                    defaultValue: argument.defaultValue
                }
            ]))
        };
    }
}
