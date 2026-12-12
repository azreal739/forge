import {
  createImageSprite,
  createShaderStore,
  createWorld,
  Game,
  PositionComponent,
  ScaleComponent,
  ImageAnimationSystem,
  ImageCache,
  registerCamera,
  registerInputs,
  registerRendering,
  registerSpriteAnimationManager,
} from '../../src';
import * as animationDemo from './animationDemo';
import { ControlAdventurerSystem } from './control-adventurer-system';

export const game = new Game();

const imageCache = new ImageCache();
const shaderStore = createShaderStore();

const world = createWorld('world', game);
const { inputsManager } = registerInputs(world);
const cameraEntity = registerCamera(world, {});
const spriteAnimationManager = registerSpriteAnimationManager();
const { renderLayers } = registerRendering(game, world, spriteAnimationManager);

const shipSpriteSheet = await imageCache.getOrLoad('ship_spritesheet.png');
const adventurerSpriteSheet = await imageCache.getOrLoad(
  'adventurer_spritesheet.png',
);

const shipSprite = createImageSprite(
  shipSpriteSheet,
  renderLayers[0],
  shaderStore,
  cameraEntity,
);

const adventureSprite = createImageSprite(
  adventurerSpriteSheet,
  renderLayers[0],
  shaderStore,
  cameraEntity,
);

// The controllable character on the right runs with 'a' or 'd', jumps with 'w', and attacks with 'space'.
animationDemo.setupAnimationsDemo(
  spriteAnimationManager,
  world,
  shipSprite,
  adventureSprite,
  inputsManager,
);
// animationDemo.setupAnimationsStressTest(animationManager, world, shipSprite, 10000);

const controls = new ControlAdventurerSystem(inputsManager);
world.addSystems(
  new ImageAnimationSystem(world.time, spriteAnimationManager),
  controls,
);

// Keep the demo in the engine's normal viewport; only lay out its examples.
const previews: Array<() => void> = [];
for (const entity of world.queryEntities([
  PositionComponent.symbol,
  ScaleComponent.symbol,
])) {
  const slot = document.getElementById(entity.name);
  if (!slot) continue;
  const position = entity.getComponentRequired<PositionComponent>(
    PositionComponent.symbol,
  );
  const scale = entity.getComponentRequired<ScaleComponent>(
    ScaleComponent.symbol,
  );
  const ship = entity.name.startsWith('ship-');
  const player = entity.name === 'adventurer-controllable';
  previews.push(() => {
    const box = slot.getBoundingClientRect();
    position.x = box.left + box.width / 2 - window.innerWidth / 2;
    position.y = box.top + box.height / 2 - window.innerHeight / 2;
    const factor = Math.min(
      player ? 2.4 : 1,
      box.width / (ship ? 210 : 175),
      box.height / (ship ? 160 : 165),
    );
    scale.x = factor * (ship ? 0.5 : 0.3);
    scale.y = factor * (ship ? 0.5 : 0.6);
  });
}
const layout = () => previews.forEach((update) => update());
layout();
window.addEventListener('resize', layout);
window.addEventListener('scroll', layout, { passive: true });

document
  .querySelectorAll<HTMLButtonElement>('button[data-action]')
  .forEach((button) => {
    button.addEventListener('click', () =>
      controls.queue(button.dataset.action!),
    );
    button.addEventListener('keydown', (event) => {
      // Space on a focused button already activates it.
      if (event.code === 'Space') event.stopPropagation();
    });
  });

game.run();
