import {barText, barSvg, parseValues} from './chart.js';
import {extensionConfig} from './config.js';
import definitions from './block-definitions.json' with {type: 'json'};
import japanese from './ja.json' with {type: 'json'};
import type {ScratchApi, TurboWarpExtension} from './runtime-api.js';
import {isChartType, outline, parseJson, sparkline, statistic, STATISTICS, svgDataUri, tryRender, type Statistic} from './viz/index.js';

type BlockTypeName = 'REPORTER';
type ArgumentTypeName = 'STRING';

interface DefinitionArgument {
  type: ArgumentTypeName;
  defaultValue: string;
  menu?: string;
}

interface BlockDefinition {
  opcode: string;
  blockType: BlockTypeName;
  text: string;
  description: string;
  arguments: Record<string, DefinitionArgument>;
}

interface MenuDefinition {
  acceptReporters: boolean;
  items: string[];
}

const blockDefinitions = definitions.blocks as readonly BlockDefinition[];
const menuDefinitions = definitions.menus as Readonly<Record<string, MenuDefinition>>;

const messageId = (opcode: string) => extensionConfig.id + '.' + opcode;

/** Reporters must never interrupt a running project, so every failure becomes an empty string. */
function quietly<T extends string | number>(work: () => T): T | '' {
  try {
    return work();
  } catch {
    return '';
  }
}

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
      blocks: blockDefinitions.map((block) => this.toScratchBlock(block)),
      menus: Object.fromEntries(Object.entries(menuDefinitions).map(([id, menu]) => [id, {acceptReporters: menu.acceptReporters, items: [...menu.items]}]))
    };
  }

  public arrayBars(args: {VALUES: unknown}): string {
    return barText(parseValues(this.scratch.Cast.toString(args.VALUES)));
  }

  public arraySvg(args: {VALUES: unknown}): string {
    return barSvg(parseValues(this.scratch.Cast.toString(args.VALUES)));
  }

  public chartSvg(args: {TYPE: unknown; DATA: unknown}): string {
    return this.chart(args.TYPE, args.DATA, '');
  }

  public chartSvgWithOptions(args: {TYPE: unknown; DATA: unknown; OPTIONS: unknown}): string {
    return this.chart(args.TYPE, args.DATA, this.scratch.Cast.toString(args.OPTIONS));
  }

  public svgDataUri(args: {SVG: unknown}): string {
    const svg = this.scratch.Cast.toString(args.SVG).trim();
    // Only SVG documents; anything else would turn this block into a generic data: URI encoder.
    return /^<svg[\s>]/u.test(svg) && svg.endsWith('</svg>') ? svgDataUri(svg) : '';
  }

  public sparkline(args: {VALUES: unknown}): string {
    return quietly(() => sparkline(parseJson(this.scratch.Cast.toString(args.VALUES))));
  }

  public jsonOutline(args: {DATA: unknown}): string {
    return quietly(() => outline(parseJson(this.scratch.Cast.toString(args.DATA))));
  }

  public arrayStatistic(args: {STAT: unknown; VALUES: unknown}): number | '' {
    const stat = this.scratch.Cast.toString(args.STAT).trim().toLowerCase();
    if (!(STATISTICS as readonly string[]).includes(stat)) return '';
    return quietly(() => statistic(parseJson(this.scratch.Cast.toString(args.VALUES)), stat as Statistic));
  }

  private chart(type: unknown, data: unknown, options: string): string {
    const name = this.scratch.Cast.toString(type).trim().toLowerCase();
    if (!isChartType(name)) return '';
    return quietly(() => tryRender({type: name, data: this.scratch.Cast.toString(data), options}));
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
            defaultValue: argument.defaultValue,
            ...(argument.menu === undefined ? {} : {menu: argument.menu})
          }
        ])
      )
    };
  }
}
