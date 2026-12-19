/**
 * KARAKTER RONDE 5 — API publik untuk koordinator/scene.
 * Lihat CHARACTER-API.md di folder ini.
 */
export {CharacterCard, characterTextureCacheStats, type CharacterCardProps} from './CharacterCard';
export {HandPoseSheet, ScarTurnSheet} from './proof-hands';
export {
  characterWorldJoints, DEFAULT_HEIGHT_M, type WorldJoints,
} from './joints';
export {lightCardParams, keyDirection, type LightRig, type LightCardParams} from './light';
export {
  recognitionAt, recognitionPose, clothSwayAt, blinkAt, withIdle,
  RECOGNITION_EVENTS, RECOGNITION_DURATION, type RecognitionState,
} from './acting';
export {
  HAND_POSES, buildHand, blendHandPose,
  type HandPoseName, type HandPoseDef, type HandShape,
} from './hand';
export {
  SCAR_LOCAL, OCCLUSION_ORDER, FACE_LANDMARKS,
  projectHeadPoint, scarOnScreen, browVisibility, type HeadFrame,
} from './scar';
export {buildBody, type Body, type BodyOptions} from './body';
export {
  PROPORTIONS, JOINT_LIMITS, computeJoints, pelvisHeight,
  type Kind, type Pose, type Vec2, type Vec3,
} from './skeleton';
export {
  presetPose, walkPose, lerpPose, lerpExpression, EXPRESSIONS,
  type PoseName, type Expression, type ExpressionName, type Viseme,
} from './poses';
export {paintCharacter, paintCacheKey, CARD_BOUNDS, type PaintOptions} from './paint';
