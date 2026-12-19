/**
 * Sistem karakter ronde 3 — API publik untuk worker scene.
 * Dokumentasi lengkap: API.md di folder ini.
 */
import React from 'react';
import {Character} from './Character';
import type {CharacterProps} from './types';

export const DayangSumbi: React.FC<CharacterProps> = (p) => <Character {...p} kind="dayang" />;
export const Sangkuriang: React.FC<CharacterProps> = (p) => <Character {...p} kind="sangkuriang" />;
export const SangkuriangAnak: React.FC<CharacterProps> = (p) => <Character {...p} kind="anak" />;

export {Tumang, Jin} from './creatures';
export {CHAR_VIEWBOX} from './Character';
export {walkGroundSpeed, lerpPose, ADULT_FEMALE, ADULT_MALE, CHILD} from './anatomy';
export {POSES, POSE_EXPRESSION, walkPose} from './poses';
export type {
  Angle, Expression, PoseName, HandPose, Wind, CharacterLight,
  CharacterProps, TumangProps, TumangPose, JinProps, JinVariant, JinPose,
} from './types';
