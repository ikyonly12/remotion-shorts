/**
 * KARAKTER RONDE 6 — API publik untuk koordinator/scene.
 * Manusia + jin 3 arketipe + ayam + Tumang + burung + properti pegang,
 * semuanya kartu 2,5D. Lihat CHARACTER-API.md di folder ini.
 */
export {
  CharacterCard, characterTextureCacheStats,
  type CharacterCardProps, type HeldPropSpec, type HeldPropKind,
} from './CharacterCard';
export {
  HandPoseSheet, ScarTurnSheet, CreatureSheet, HeldPropSheet,
} from './proof-hands';
export {
  characterWorldJoints, DEFAULT_HEIGHT_M, type WorldJoints,
} from './joints';
export {
  lightCardParams, keyDirection, LIGHT_LIMITS,
  type LightRig, type LightCardParams,
} from './light';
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
export {
  buildBody, buildFigure, viewSector, DEFAULT_CARD_BOUNDS,
  type Body, type Figure, type BodyOptions, type Layer, type LayerFill,
  type ViewSector, type CreatureAction, type AoSpot, type ContactPoint,
} from './body';
export {buildCreature, crowPoseAt, type CrowPose} from './creatures';
export {
  buildHeldProps, handPoseForProp, HELD_PROP_KINDS,
} from './props';
export {
  PROPORTIONS, JOINT_LIMITS, computeJoints, pelvisHeight,
  HUMANOID_KINDS, CREATURE_KINDS, isHumanoid, isJin,
  type Kind, type HumanKind, type JinKind, type AnimalKind,
  type HumanoidKind, type Pose, type Vec2, type Vec3,
} from './skeleton';
export {
  presetPose, walkPose, lerpPose, lerpExpression, EXPRESSIONS,
  type PoseName, type Expression, type ExpressionName, type Viseme,
} from './poses';
export {
  paintCharacter, paintFigure, paintCacheKey, CARD_BOUNDS,
  type PaintOptions,
} from './paint';
