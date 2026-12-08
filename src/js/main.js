import '../styles/index.scss';
import common from './modules/common';
import simpleLoader from "@/js/modules/loader";
import {heroCardTilt} from './modules/paralax-anim';
import {heroTitleAnimation} from './modules/title-anim';
import {initProjectsAnimation} from './modules/projects-anim';
import {initExperienceAnimation} from './modules/experience-anim';
import {initSkillsAnimation} from './modules/skills-anim';
import {initContactAndServices} from './modules/contact-anim';

common();
simpleLoader();

window.addEventListener('onLoaderLoaded', () => {
heroCardTilt();
heroTitleAnimation();
initExperienceAnimation();
initProjectsAnimation();
initSkillsAnimation();
initContactAndServices();
});
