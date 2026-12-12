import {
  Entity,
  FlipComponent,
  ImageAnimationComponent,
  InputManager,
  System,
  TriggerAction,
} from '../../src';
import { ADVENTURER_ANIMATIONS } from './animationEnums';
import { ControlAdventurerComponent } from './control-adventurer-component';

export class ControlAdventurerSystem extends System {
  private pending: string | undefined;

  /** Use the same state transitions for toolbar clicks as for key presses. */
  public queue(action: string): void {
    this.pending = action;
  }

  private readonly _inputsManager: InputManager;
  constructor(inputsManager: InputManager) {
    super('control adventurer', [
      ControlAdventurerComponent.symbol,
      ImageAnimationComponent.symbol,
      FlipComponent.symbol,
    ]);
    this._inputsManager = inputsManager;
  }

  public run(entity: Entity): void {
    const imageAnimationComponent =
      entity.getComponentRequired<ImageAnimationComponent>(
        ImageAnimationComponent.symbol,
      );

    const flipComponent = entity.getComponentRequired<FlipComponent>(
      FlipComponent.symbol,
    );

    const command = this.pending;
    this.pending = undefined;
    const attackAction = this._inputsManager.getAction<TriggerAction>('attack');
    const runRAction = this._inputsManager.getAction<TriggerAction>('runR');
    const runLAction = this._inputsManager.getAction<TriggerAction>('runL');
    const jumpAction = this._inputsManager.getAction<TriggerAction>('jump');

    if (
      (command === 'jump' || jumpAction?.isTriggered) &&
      imageAnimationComponent.currentAnimationSetName !==
        ADVENTURER_ANIMATIONS.jump
    ) {
      // jump always happens immediately
      imageAnimationComponent.setCurrentAnimation(ADVENTURER_ANIMATIONS.jump);
    } else if (command === 'runL' || runLAction?.isTriggered) {
      // run and attack happen at the end of the current animation
      imageAnimationComponent.nextAnimationSetName = ADVENTURER_ANIMATIONS.run;
      flipComponent.flipX = true;
    } else if (command === 'runR' || runRAction?.isTriggered) {
      imageAnimationComponent.nextAnimationSetName = ADVENTURER_ANIMATIONS.run;
      flipComponent.flipX = false;
    } else if (command === 'attack' || attackAction?.isTriggered) {
      imageAnimationComponent.nextAnimationSetName =
        ADVENTURER_ANIMATIONS.attack1;
    }
  }
}
