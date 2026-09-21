import { LibraryVideo } from '../types';
import { mediaUrl } from '../lib/mediaUrl';

export const libraryVideos: LibraryVideo[] = [
    {
        id: 'stranger-mirror',
        title: 'A Stranger in the Mirror',
        description: 'An exploration of the shadow self and the parts of us we keep hidden from view.',
        url: mediaUrl("dnau72.mp4"),
        category: 'theory',
        domain: 'Shadow',
        symbol: '🜍', // Antimony (Wolf of metals/Shadow)
    },
    {
        id: 'minds-os',
        title: "Your Mind's OS",
        description: 'Understanding the underlying software of your consciousness and how it processes reality.',
        url: mediaUrl("t5epdn.mp4"),
        category: 'mind',
        domain: 'Mind',
        symbol: '🜅', // Mind/Intelligence
    },
    {
        id: 'personality-map',
        title: 'Your personality is a map',
        description: 'How your personality functions as a navigational tool for the world, and its inherent limitations.',
        url: mediaUrl("7swh24.mp4"),
        category: 'theory',
        domain: 'Theory',
        symbol: '🜛', // Salt (Structure/Base)
    },
    {
        id: 'mental-toolkit',
        title: 'Building your Mental Toolkit',
        description: 'Essential cognitive tools for sense-making, decision-making, and psychological resilience.',
        url: mediaUrl("d0ne0h.mp4"),
        category: 'mind',
        domain: 'Mind',
        symbol: '🝧', // Alchemical tool/operation
    },
    {
        id: 'map-for-mind',
        title: 'A Map for your Mind',
        description: 'Navigating the complex landscape of thoughts, beliefs, and awareness.',
        url: mediaUrl("5lxurs.mp4"),
        category: 'theory',
        domain: 'Theory',
        symbol: '🜶', // Earth (The ground/Map)
    },
    {
        id: 'upgrading-os',
        title: "Upgrading your Mind's OS",
        description: 'Practical steps to evolve your level of consciousness and update your mental models.',
        url: mediaUrl("0pqp1q.mp4"),
        category: 'mind',
        domain: 'Mind',
        symbol: '🝦', // Transformation
    },
    {
        id: 'maps-growth',
        title: 'Maps of Human Growth',
        description: 'Overview of developmental psychology and the stages of human maturation.',
        url: mediaUrl("znb9ff.mp4"),
        category: 'theory',
        domain: 'Theory',
        symbol: '🜚', // Living Gold (Growth/Value)
    },
    {
        id: 'emotional-brain',
        title: 'Unlocking the Emotional Brain (Ecker et al.)',
        description: 'The science of memory reconsolidation and how to rewire deep-seated emotional patterns.',
        url: mediaUrl("89dim2.mp4"),
        category: 'emotions',
        domain: 'Mind',
        symbol: '🝥', // Heart/Emotion
    },
];

export const videoCategories = {
    theory: 'Integral Theory & Maps',
    mind: 'Cognitive OS & Mind Tools',
    emotions: 'Emotional Intelligence',
    practice: 'Applied Practices',
};

export const videoDomains = {
    Theory: 'Theory',
    Mind: 'Mind',
    Body: 'Body',
    Shadow: 'Shadow',
    Spirit: 'Spirit',
};
