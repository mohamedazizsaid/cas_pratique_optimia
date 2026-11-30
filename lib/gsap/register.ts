'use client';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Flip } from 'gsap/Flip';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(
  useGSAP,
  Flip,
  MotionPathPlugin,
  DrawSVGPlugin,
  CustomEase,
  ScrollTrigger,
  SplitText
);

CustomEase.create('seuil', 'M0,0 C0.16,1 0.3,1 1,1');
CustomEase.create('seuilInOut', 'M0,0 C0.65,0 0.35,1 1,1');

export { gsap, useGSAP, Flip, ScrollTrigger, DrawSVGPlugin };
