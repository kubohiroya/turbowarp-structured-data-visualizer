import {barText, barSvg, parseValues} from './chart.js';
import {extensionConfig} from './config.js';
import definitions from './block-definitions.json' with {type: 'json'};
import japanese from './ja.json' with {type: 'json'};
import type {ScratchApi, TurboWarpExtension} from './runtime-api.js';

type BlockTypeName = 'REPORTER';
type ArgumentTypeName = 'STRING';

interface DefinitionArgument {
  type: ArgumentTypeName;
  defaultValue: string;
}

interface BlockDefinition {
  opcode: string;
  blockType: BlockTypeName;
  text: string;
  description: string;
  arguments: Record<string, DefinitionArgument>;
}

const blockDefinitions = definitions.blocks as readonly BlockDefinition[];

const messageId = (opcode: string) => extensionConfig.id + '.' + opcode;

export class StructuredDataVisualizer implements TurboWarpExtension {
  public constructor(private readonly scratch: ScratchApi) {
    scratch.translate.setup?.({
      ja: {
        [messageId('name')]: japanese.extensionName,
        ...Object.fromEntries(Object.entries(japanese.blocks).map(([opcode, value]) => [messageId(opcode), value.text]))
      }
    });
  }

  public getInfo(): Record<string, unknown> {
    return {
      id: extensionConfig.id,
      name: this.scratch.translate({id: messageId('name'), default: definitions.extensionName}),
      docsURI: extensionConfig.docsURI,
      blockIconURI: extensionConfig.blockIconURI,
      blocks: blockDefinitions.map((block) => this.toScratchBlock(block))
    };
  }

  public arrayBars(args: {VALUES: unknown}): string {
    return barText(parseValues(this.scratch.Cast.toString(args.VALUES)));
  }

  public arraySvg(args: {VALUES: unknown}): string {
    return barSvg(parseValues(this.scratch.Cast.toString(args.VALUES)));
  }

  private toScratchBlock(block: BlockDefinition): Record<string, unknown> {
    return {
      opcode: block.opcode,
      blockType: this.scratch.BlockType[block.blockType],
      text: this.scratch.translate({id: messageId(block.opcode), default: block.text}),
      arguments: Object.fromEntries(
        Object.entries(block.arguments).map(([name, argument]) => [
          name,
          {
            type: this.scratch.ArgumentType[argument.type],
            defaultValue: argument.defaultValue
          }
        ])
      )
    };
  }
}
