export {CharacterR4, characterBox, type CharacterProps, type Light} from './Character';
export {
  PROPORTIONS, JOINT_LIMITS, computeJoints, clampPose, pelvisHeight, project,
  type Kind, type Pose, type ArmPose, type LegPose, type Joints, type Side,
} from './skeleton';
export {buildBody, type Body, type BodyOptions, type HandShape, type Layer} from './body';
export {
  presetPose, poseBerdiri, walkPose, lerpPose, withIdle, blinkAt,
  EXPRESSIONS, lerpExpression, VISEMES,
  type PoseName, type Expression, type ExpressionName, type Viseme,
} from './poses';
