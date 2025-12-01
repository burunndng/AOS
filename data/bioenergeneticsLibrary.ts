import { BioenergeneticsPractice, BioenergeneticsStep } from '../types.ts';

export const bioenergeneticsPractices: BioenergeneticsPractice[] = [
  {
    id: 'standing-meditation',
    name: 'Standing Meditation',
    shortDescription: 'Feel your feet. Establish ground contact.',
    intention: 'Build foundational grounding and nervous system stability',
    duration: { min: 3, max: 5 },
    difficulty: 'Beginner',
    focusSegments: ['pelvic', 'legs'],
    primaryMechanism: 'Proprioceptive ground contact, vagal tone stabilization, parasympathetic activation',
    evidenceLevel: 'Strong',
    safetyNotes: [
      'Stop if you feel dizzy—sit down immediately',
      'If you feel numb or disconnected, open your eyes and look around the room'
    ],
    contraindications: [
      'Severe dizziness or vertigo',
      'Recent surgery or acute injury'
    ],

    explanation: {
      overview: `Standing Meditation is the foundation of all bioenergetics work. You're not trying to "feel energy" or achieve a special state. You're simply learning to feel your feet on the ground—your literal contact with the earth. This grounds your nervous system, activates your parasympathetic (calming) branch, and prepares you for deeper work.`,
      mechanism: `When you feel your feet clearly, proprioceptive neurons in your feet and legs send signals to your brain that you are supported and safe. This activates your ventral vagal system (the "social engagement" state), lowering your heart rate and anxiety. Many people spend their whole lives "up in their head"—disconnected from their body. This practice reverses that.`,
      benefits: [
        'Reduces anxiety and hypervigilance',
        'Improves balance and spatial awareness',
        'Prepares you for discharge work (grounding is a prerequisite)',
        'Feels calming within 1-2 minutes'
      ],
      whenToUse: 'Anytime, especially when anxious, scattered, or before other bioenergetics practices. Do this daily if possible.'
    },

    steps: [
      {
        order: 1,
        title: 'Find Your Stance',
        instructions: 'Stand with your feet hip-width apart (about 6-8 inches between your feet). Toes pointing forward, parallel. Knees slightly bent—not locked rigid, not deeply bent. Just soft, like you\'re ready to move but not tense. Your feet are your foundation. Everything else follows.',
        cues: [
          'Feet parallel, toes forward',
          'Feel both heels contacting the ground equally',
          'Knees have a soft bend—you should be able to straighten them slightly if you lock them',
          'Weight balanced 50/50 between both feet',
          'Shoulders relaxed, not hunched'
        ],
        safety: 'If you feel unstable, widen your feet or place your hand on something. This is normal—your legs may have forgotten how to stand naturally.'
      },
      {
        order: 2,
        title: 'Wake Up Your Feet',
        instructions: 'Close your eyes if it feels safe, or soften your gaze down. Take 3 slow, full breaths. Then shift your attention down to your feet. Don\'t try to force sensation—just gently notice. What does contact with the ground feel like? Temperature? Pressure? Texture?',
        duration: '60 seconds',
        cues: [
          'What texture is the ground? Hard? Warm?',
          'Can you feel the full arch of your foot, or just the heel and ball?',
          'Is the contact solid, vague, or somewhere in between?',
          'Rock your weight slightly forward-back, side-to-side to wake sensation',
          'If you feel numb, this is NOT failure—your nervous system is just protective'
        ],
        ifModified: 'Numbness in feet is common in modern life. We spend hours in shoes, sitting, disconnected. Your feet will "turn on" with practice.',
        safety: 'If you feel dizzy, open your eyes and look at the horizon. If dissociated or floaty, ground yourself: look around, name 5 things you see, 4 things you can touch.'
      },
      {
        order: 3,
        title: 'Become the Earth',
        instructions: 'Now imagine your bones are heavy—heavy like stone, heavy like they\'re made of earth. Gravity is pulling down through your legs, through your feet, right into the ground beneath you. You don\'t have to hold yourself up anymore. The earth holds you. Let your weight sink with each exhale. Breathe naturally, no control.',
        duration: '2-3 minutes',
        cues: [
          'Feel the ground pushing UP into your feet with equal force',
          'Your legs might start to tremble or vibrate—this is your nervous system releasing. Let it.',
          'Keep your belly soft. If you\'re holding your stomach, you\'re holding your breath, which blocks release.',
          'Jaw relaxed. Check if you\'re clenching.',
          'As you settle, notice if your breathing slows on its own',
          'Your whole body is supported. You are held.'
        ],
        ifModified: 'If tremoring is intense, soften the bend in your knees. Tremors are GOOD—this is your body discharging old activation.'
      },
      {
        order: 4,
        title: 'Witness What Shifted',
        instructions: 'Slowly open your eyes (if closed). Don\'t rush. Take a moment. Notice: What\'s different now? Do your feet feel more solid, more present? Does your body feel heavier, or lighter? Are you more anxious, or more calm? There\'s no right answer—just witness.',
        cues: [
          'How is your breathing now? Faster, slower, or about the same?',
          'Are you feeling more grounded, or more anxious?',
          'Did your legs vibrate or tremble? If so, that\'s excellent.',
          'How does the ground feel under your feet compared to before?',
          'Notice your emotional state without judgment—just observe'
        ]
      }
    ],

    commonQuestions: [
      {
        question: 'I don\'t feel anything in my feet. Am I doing it wrong?',
        answer: 'No. If you\'re dissociated or armored, sensation may be numb. This is normal. Keep your attention on your feet for longer—3-5 minutes. You can also gently rock your weight forward and back to wake up the sensation. Your feet will "turn on" over time.'
      },
      {
        question: 'My legs are shaking. Is this normal?',
        answer: 'Yes! Shaking or trembling is a sign your nervous system is activating and releasing. This is healthy. Don\'t try to stop it. Let it happen. This is the body healing itself.'
      },
      {
        question: 'How long should I do this?',
        answer: '3-5 minutes is ideal. If you\'re new, start with 3 minutes. Over time, you can extend to 5-10 minutes if you want. But even 1 minute of standing meditation is better than nothing.'
      },
      {
        question: 'Can I do this with my eyes open?',
        answer: 'Yes. Closed eyes help with internal focus, but open is fine too. Do whatever feels safest. If you feel anxious with eyes closed, keep them open.'
      },
      {
        question: 'Should I breathe in a special way?',
        answer: 'No. Breathe naturally. Don\'t control your breath. Let your belly move with the breath. If you hold your breath, your body can\'t release.'
      }
    ]
  },

  {
    id: 'heel-drops',
    name: 'Heel Drops',
    shortDescription: 'Activate your legs. Wake up the body.',
    intention: 'Build leg activation and neurogenic tremor discharge',
    duration: { min: 2, max: 3 },
    difficulty: 'Beginner',
    focusSegments: ['pelvic', 'legs', 'whole-body'],
    primaryMechanism: 'Impact-triggered proprioceptive feedback, shock absorption activating reflexive tremor',
    evidenceLevel: 'Moderate',
    safetyNotes: [
      'Stop if you feel sharp pain in knees or joints',
      'Make sure you have solid footing—nothing slippery'
    ],
    contraindications: [
      'Joint pain or arthritis in knees/ankles',
      'Recent knee/ankle injury',
      'Osteoporosis',
      'Pregnancy'
    ],

    explanation: {
      overview: `Heel Drops is simple: you stand on the balls of your feet and drop your heels sharply to the ground. The impact sends a shock through your body, waking up your legs and nervous system. This is a quick way to trigger the neurogenic tremor response—your body\'s natural way of releasing accumulated tension and activation.`,
      mechanism: `When you drop your heels, the impact is absorbed through your legs, triggering proprioceptive feedback that activates the tremor reflex. Your nervous system interprets this as "something just happened"—and responds by tremoring to discharge any held tension. This is the same mechanism as Traumatic Release Exercises (TRE).`,
      benefits: [
        'Rapid activation of leg tremoring',
        'Wakes up a numb or dissociated body',
        'Builds charge quickly',
        'Prepares you for deeper discharge work'
      ],
      whenToUse: 'When you feel numb, disconnected, or want to wake up your body. Before other practices.'
    },

    steps: [
      {
        order: 1,
        title: 'Get on Your Toes',
        instructions: 'Stand with feet hip-width apart. Rise up onto the balls of your feet. Let your heels come up off the ground. Your weight is now on your toes and the balls of your feet.',
        duration: '10-15 seconds',
        cues: [
          'Feel your calf muscles working',
          'Keep your body upright',
          'Jaw loose'
        ]
      },
      {
        order: 2,
        title: 'Drop with Impact',
        instructions: 'Drop your heels sharply to the ground. Let the weight fall. Feel the shock travel up through your legs. Immediately rise back up onto your toes.',
        duration: '20-30 drops',
        cues: [
          'Each drop is sharp, not gentle',
          'Feel the shock travel up through your legs',
          'Repeat 20-30 times, rhythmically',
          'Exhale as you drop'
        ],
        safety: 'Don\'t jump or bounce—simply drop and rise. Let gravity do the work.'
      },
      {
        order: 3,
        title: 'Let Your Legs Vibrate',
        instructions: 'After 20-30 drops, plant your feet flat on the ground. Now just stand. Let your legs shake. Don\'t do anything. Your nervous system will tremor if you let it.',
        duration: '1-2 minutes',
        cues: [
          'Stand still',
          'Breathe naturally',
          'Let trembling happen',
          'If it stops, you can do another round of drops'
        ]
      },
      {
        order: 4,
        title: 'Rest and Notice',
        instructions: 'When you\'re ready, sit down or stand still and just notice. How does your body feel now? Different energy? Warmer? More awake?',
        cues: [
          'What changed?',
          'Are your legs still vibrating?',
          'How\'s your mood?'
        ]
      }
    ],

    commonQuestions: [
      {
        question: 'Should I do heel drops fast or slow?',
        answer: 'Rhythmic and steady—like a drum. Not frantically fast, but with a clear beat. Aim for 1 drop per second. This allows your nervous system to sync with the rhythm.'
      },
      {
        question: 'My legs aren\'t tremoring. What\'s wrong?',
        answer: 'Try one more round of drops, or increase the impact slightly. Some people tremor easily; others take more time. Be patient. If still nothing, your nervous system may need gentler work first. Try Standing Meditation instead.'
      },
      {
        question: 'Can I do this daily?',
        answer: 'Yes. Heel Drops are safe to do daily. They\'re a quick way to activate. But if you do them, integrate afterward (rest 5 minutes with slow breathing).'
      },
      {
        question: 'Is the sound okay?',
        answer: 'Yes. The dropping sound is part of it. If you live in an apartment and noise is an issue, you can do this on a mat and drop more gently.'
      }
    ]
  },

  {
    id: 'forward-bend',
    name: 'Forward Bend with Knee Bend',
    shortDescription: 'Release your lower body and unlock your breath.',
    intention: 'Deep pelvic and diaphragmatic release, full-body discharge',
    duration: { min: 1, max: 3 },
    difficulty: 'Beginner',
    focusSegments: ['pelvic', 'abdominal', 'diaphragmatic', 'legs'],
    primaryMechanism: 'Gravity-assisted spinal flexion, diaphragm release, neurogenic tremor in legs',
    evidenceLevel: 'Strong',
    safetyNotes: [
      'If dizzy, bend knees more or come up slowly',
      'Stop if you feel numb or dissociated (come up, open eyes)',
      'If pain (not stretch) appears, come up slowly'
    ],
    contraindications: [
      'Severe lower back pain or herniated disc',
      'Uncontrolled high blood pressure',
      'Recent spine surgery'
    ],

    explanation: {
      overview: `This is a Lowenian classic. You roll down forward, let your head hang, and breathe. Your legs may vibrate or tremble—this is discharge. The forward bend stretches the entire posterior chain (back, glutes, hamstrings) and allows the diaphragm to release. It\'s one of the fastest ways to induce neurogenic tremor and emotional release.`,
      mechanism: `When you hang forward, gravity pulls on your spine, creating traction. Your hamstrings and calves stretch, triggering proprioceptive feedback. The inversion (head below heart) also affects your vagal nerve, promoting parasympathetic activation. Combined with deep breathing, this often triggers tremoring in the legs—a sign your nervous system is discharging held tension.`,
      benefits: [
        'Rapid tremoring and discharge',
        'Releases lower back and hamstring tension',
        'Allows diaphragm to open',
        'Can trigger emotional release (tears, sighs, laughter)',
        'One of the most powerful beginner techniques'
      ],
      whenToUse: 'When you want deeper release than grounding alone. After Standing Meditation or Heel Drops. Great for pelvic armor release.'
    },

    steps: [
      {
        order: 1,
        title: 'Setup: Feet Parallel',
        instructions: 'Stand with feet hip-width apart (6-8 inches). Toes forward, parallel. Knees are NOT locked—they\'re soft. You\'ll be bending them shortly.',
        cues: [
          'Feet parallel, not splayed',
          'Knees soft',
          'Jaw relaxed'
        ]
      },
      {
        order: 2,
        title: 'Roll Down Slowly',
        instructions: 'Starting at the top of your head, slowly roll down. Vertebra by vertebra. Let your neck hang. Let your arms hang. Your hands should naturally move toward your feet or shins.',
        duration: '10-20 seconds',
        cues: [
          'Go slowly—no jerking',
          'Feel each vertebra moving',
          'Let gravity do the work',
          'Exhale as you roll down'
        ],
        safety: 'If you feel dizzy, stop and stand up slowly, hands on thighs.'
      },
      {
        order: 3,
        title: 'Bend Your Knees',
        instructions: 'Once you\'re folded, bend your knees as much as needed so that your fingertips touch the floor (or shins, or thighs—wherever is comfortable). This is NOT a hamstring stretch. Your goal is to let your head hang freely and relax your lower back.',
        cues: [
          'Knees are bent—this is not a stiff stretch',
          'Your head hangs loose, no tension in neck',
          'Belly is soft and relaxed',
          'Shoulders release away from ears'
        ],
        ifModified: 'If touching the floor is hard, rest your hands on your shins or thighs. This position is fine.'
      },
      {
        order: 4,
        title: 'Breathe and Let It Happen',
        instructions: 'Stay here for 1-3 minutes. Breathe naturally into your belly. DON\'T force your legs to shake. Just hang. Your legs may start tremoring on their own. If they do, let them. If not, that\'s okay too.',
        duration: '1-3 minutes',
        cues: [
          'Breathe into your belly, not your chest',
          'Feel the weight of your upper body hanging',
          'If legs tremor, let them. Don\'t control it.',
          'You may feel like crying, sighing, or laughing. All normal.'
        ],
        safety: 'If you feel numb, floaty, or disconnected, come up SLOWLY (hands on thighs) and open your eyes. Look around. Ground your feet.'
      },
      {
        order: 5,
        title: 'Roll Up Slowly',
        instructions: 'When you\'re ready (or after 1-3 minutes), slowly roll back up. Hands on thighs. Roll from your lower back, then middle back, then upper back. Head comes up last. Come to standing and pause.',
        duration: '10-20 seconds',
        cues: [
          'Roll up slowly—don\'t rush',
          'Let your hands help',
          'Head comes up last',
          'Stand still for a moment. Notice the shift.'
        ]
      }
    ],

    commonQuestions: [
      {
        question: 'My legs are tremoring. Should I stop?',
        answer: 'No! Keep going. Tremoring is exactly what we want. This is your nervous system discharging. Let it happen. The more you let it, the more release you\'ll feel.'
      },
      {
        question: 'I feel numb or disconnected. Is this normal?',
        answer: 'If numbness is mild, it may mean you\'re dissociated—your body protecting you. You can continue slowly, or come up. If you feel very floaty or far away, come up, stand, open your eyes, and ground your feet. You\'re safe.'
      },
      {
        question: 'I don\'t feel anything. Is the practice not working?',
        answer: 'Numbness/no feeling often means heavy armoring. This is normal. Keep showing up. Over multiple sessions, sensation will return. Your body will gradually trust that it\'s safe to feel.'
      },
      {
        question: 'Can I bounce or deepen the stretch?',
        answer: 'No bouncing. This isn\'t a stretching exercise. The goal is to relax and let tremoring happen. Bouncing interferes with the natural release. Just hang and breathe.'
      },
      {
        question: 'What if I cry or laugh?',
        answer: 'Perfect. Emotions surfacing is the work working. This is emotional release. Let it come. You\'re safe. Keep breathing. The emotion will pass.'
      }
    ]
  },

  {
    id: 'the-bow',
    name: 'The Bow (Arch)',
    shortDescription: 'Open your chest. Break heart armor.',
    intention: 'Release thoracic armor, build charge, express vulnerability',
    duration: { min: 1, max: 2 },
    difficulty: 'Intermediate',
    focusSegments: ['thoracic', 'diaphragmatic', 'oral'],
    primaryMechanism: 'Pectoral stretch with breathing + vocalization, thoracic charge building, emotional gateway activation',
    evidenceLevel: 'Moderate',
    safetyNotes: [
      'If dizzy, release the pose immediately',
      'If panic arises, come forward slowly',
      'Sound is part of the practice—don\'t suppress it even if embarrassed'
    ],
    contraindications: [
      'Uncontrolled high blood pressure',
      'Recent open-heart surgery or chest trauma',
      'Severe back pain or spondylolisthesis',
      'Advanced pregnancy'
    ],

    explanation: {
      overview: `The Bow is a signature Lowenian technique. It\'s deceptively powerful: you arch your back, open your chest, and make sound. The combination breaks through thoracic ("heart") armor—the chronic tension that protects against grief, longing, and vulnerability. Many people hold their breath and collapse their chest. The Bow forces you to feel differently. It\'s an advanced beginner practice.`,
      mechanism: `Thoracic armor is held by pectoral muscles, intercostals, and chronic shallow breathing. When you arch your back and open your chest, you stretch those muscles and expand the thoracic space. Adding sound (vocalization) provides internal vibration that breaks the muscular holding pattern. Your nervous system initially panics ("exposure!"), then releases ("I\'m safe to feel").`,
      benefits: [
        'Opens chest and allows full breathing',
        'Breaks through grief, longing, heartbreak',
        'Builds charge rapidly',
        'Can trigger sobbing, sighing, laughter',
        'Reclaims vulnerability as strength'
      ],
      whenToUse: 'After you\'ve practiced grounding (Standing Meditation) and want deeper emotional work. Best done with good support (safe space).'
    },

    steps: [
      {
        order: 1,
        title: 'Setup: Feet Grounded',
        instructions: 'Stand with feet shoulder-width apart. Toes slightly inward (pigeon-toed). Knees bent slightly. This stance stabilizes your pelvis so the arch comes from your upper back, not your lower back.',
        cues: [
          'Feet shoulder-width, toes inward',
          'Knees soft, not locked',
          'Pelvis neutral—don\'t tuck or thrust'
        ],
        safety: 'The toes-inward stance is important—it prevents lower back strain.'
      },
      {
        order: 2,
        title: 'Place Your Fists',
        instructions: 'Make loose fists and place them at your lower back, just above your sacrum. Your knuckles point backward. This gives you support and something to press against.',
        cues: [
          'Fists on lower back (sacrum area)',
          'Knuckles point back',
          'Use them as gentle support, not hard pressure'
        ]
      },
      {
        order: 3,
        title: 'Arch and Open',
        instructions: 'Push your hips forward slightly. As you do, let your upper back arch backward. Open your chest like a sail. Your head can drop back (if safe for your neck), or stay neutral. The arch comes from your mid-back, not your lower back.',
        duration: '30-60 seconds per round',
        cues: [
          'Hips forward, not back',
          'Chest lifts and opens',
          'Shoulders relax down (not tense)',
          'Breathe INTO your chest'
        ],
        safety: 'If your lower back hurts, you\'re arching too much from below. Adjust by engaging your core slightly and arching from mid-back instead.'
      },
      {
        order: 4,
        title: 'Make Sound',
        instructions: 'As you hold the arch, on your exhale, make a sound. Start with "AHHHHH" (deep, from your chest). You can add more intensity if it feels right. The sound vibrates your chest and breaks the armor from inside. Don\'t worry about sounding "good"—this is about feeling, not performance.',
        cues: [
          'Sound comes from your chest, not your throat',
          'Start gentle ("ahhhh") and let it deepen',
          'Exhale fully',
          'Let emotion into the sound (sadness, anger, longing)'
        ],
        safety: 'If shame comes up ("I sound silly"), acknowledge it. That\'s your defense. Keep sounding gently. Shame is part of the armor.'
      },
      {
        order: 5,
        title: 'Feel the Tremor',
        instructions: 'Continue for 30-60 seconds, or until you feel trembling in your chest. When trembling starts, you can soften the sound and just feel. You may cry, sigh, or feel a wave of sadness or longing. This is release.',
        cues: [
          'Feel your chest vibrating',
          'Let emotions come up',
          'Don\'t judge what\'s happening',
          'Tears are cleansing, not a sign something is wrong'
        ]
      },
      {
        order: 6,
        title: 'Release Gently',
        instructions: 'When ready, slowly release the arch. Come upright. Take a few deep breaths. Place your hands on your chest and rest there for a moment.',
        cues: [
          'Notice how your chest feels now',
          'Can you breathe differently?',
          'What emotions are present?'
        ]
      }
    ],

    commonQuestions: [
      {
        question: 'I don\'t feel anything when I arch. Am I doing it wrong?',
        answer: 'No. Heavy chest armor means numbness. The chest can take longer to wake up. Keep practicing. Each time, your nervous system gradually learns it\'s safe to feel. Stay patient.'
      },
      {
        question: 'I feel panic when I open my chest. Is that normal?',
        answer: 'Yes. For some, chest opening triggers fear ("I\'m exposed," "I might get hurt"). This is protective armor. You can soften the intensity—smaller arch, quieter sound. Or pause and ground (back to Standing Meditation). Over time, the panic subsides as your nervous system learns openness is safe.'
      },
      {
        question: 'Do I have to make sound?',
        answer: 'Sound is essential. It\'s not optional. Even if you feel self-conscious, try a quiet "ahhh." The internal vibration from sound is what breaks the armor. Without sound, it\'s just a stretch.'
      },
      {
        question: 'What if I start crying?',
        answer: 'Cry. This is the point. Chest armor often holds grief, heartbreak, or longing. When it releases, crying is natural. You\'re safe. Let it flow. It usually passes after a few minutes, and you\'ll feel lighter.'
      },
      {
        question: 'Can I do this if I have back pain?',
        answer: 'If your pain is structural (herniated disc, spondylolisthesis), consult your doctor first. If it\'s muscular tension, gentle arching may help. Start very mild. If pain increases, stop. Never push through joint pain—only through muscular discomfort.'
      }
    ]
  },

  {
    id: 'pelvic-rocking',
    name: 'Pelvic Rocking',
    shortDescription: 'Release pelvic armor. Wake up sensation and pleasure.',
    intention: 'Soften pelvic holding, reconnect with sexuality and aggression',
    duration: { min: 2, max: 3 },
    difficulty: 'Intermediate',
    focusSegments: ['pelvic', 'abdominal'],
    primaryMechanism: 'Rhythmic pelvic mobilization, sensorimotor reeducation, pelvic floor relaxation',
    evidenceLevel: 'Moderate',
    safetyNotes: [
      'Shame and embarrassment are normal defenses—notice and continue',
      'If you freeze, stop and ground (Standing Meditation)',
      'Some urges to laugh are nervous system defense—keep going'
    ],
    contraindications: [
      'Recent pelvic surgery',
      'Severe pelvic pain or vaginismus (seek specialist)',
      'Acute trauma response'
    ],

    explanation: {
      overview: `Pelvic armor is one of the deepest holdings in the body. The pelvis is where sexual energy, aggression, and grounding live. Many people (especially from shame-based cultures or trauma backgrounds) hold their pelvis tight, tucked under, numb. Pelvic Rocking slowly softens this holding and restores sensation, pleasure, and vitality. It can feel odd or taboo at first. That\'s exactly why it\'s powerful.`,
      mechanism: `The pelvis is controlled by many muscle groups (pelvic floor, psoas, glutes, rectus femoris). When chronically tensed, these muscles restrict blood flow, numb sensation, and block sexual/aggressive impulses. Slow, rhythmic rocking mobilizes these muscles, restores blood flow, and gradually teaches your nervous system that pelvic sensation is safe. Over time, numbness gives way to aliveness.`,
      benefits: [
        'Restores sexual sensation and pleasure',
        'Allows grounded aggression and boundary-setting',
        'Releases deep pelvic tension',
        'Improves posture and ground contact',
        'Reconnects you with primal aliveness'
      ],
      whenToUse: 'After grounding (Standing Meditation). When you feel numb or disconnected from your body. To prepare for pelvic discharge work.'
    },

    steps: [
      {
        order: 1,
        title: 'Stand Grounded',
        instructions: 'Stand with feet hip-width apart, knees slightly bent. Hands on your hips. Feel your feet on the ground. Take a few breaths. Notice any resistance or shame that comes up. That\'s normal.',
        duration: '10-20 seconds',
        cues: [
          'Feet grounded',
          'Knees soft',
          'Hands lightly on hips'
        ]
      },
      {
        order: 2,
        title: 'Begin the Rock',
        instructions: 'Slowly rock your pelvis forward (hips shift forward) and back (hips shift back). This is a gentle, slow wave. Not a big movement—just a subtle forward/back rocking from your hips.',
        duration: 'Start slow, 1 rock per 2 seconds',
        cues: [
          'Hips forward, then back',
          'Like a slow wave through your pelvis',
          'Keep it gentle and rhythmic',
          'Breathe naturally'
        ],
        ifModified: 'If you feel stiff, this is armor. That\'s okay. Keep moving gently. It will soften.'
      },
      {
        order: 3,
        title: 'Increase Depth (Gradually)',
        instructions: 'After 30-40 seconds, you can make the movement slightly bigger—more exaggerated forward and back. Still slow. Still controlled. Let the movement grow as your pelvis warms up.',
        duration: '1-2 minutes',
        cues: [
          'Movement gets bigger, but still slow',
          'Let pleasure or sensation start to appear',
          'If numbness, keep going. Sensation will come.',
          'If shame/embarrassment, breathe and keep going. That\'s the defense.'
        ],
        safety: 'If you freeze or go numb, stop. Come back to Standing Meditation. Try again later.'
      },
      {
        order: 4,
        title: 'Allow Expression',
        instructions: 'You may feel urges to laugh, moan, or make sounds. You may feel sexual arousal or aggression. All of this is the pelvic energy waking up. Don\'t suppress it. Let it move through you.',
        duration: 'Remaining time',
        cues: [
          'What sensations are appearing?',
          'Sexual energy is healing, not shameful',
          'Aggression is vitality, not violence',
          'Let your body speak'
        ]
      },
      {
        order: 5,
        title: 'Slow and Close',
        instructions: 'Slowly reduce the movement. Make the rocking smaller and slower. Come back to a neutral pelvis. Hands on hips. Feel your feet. Notice the aliveness in your pelvis.',
        cues: [
          'What changed?',
          'Can you feel your pelvis more clearly?',
          'More sensation? More warmth?',
          'More aliveness?'
        ]
      }
    ],

    commonQuestions: [
      {
        question: 'I feel embarrassed or shameful doing this. Is that a sign I should stop?',
        answer: 'No. Shame is often the armor protecting the pelvic area. The fact that you feel shame means you\'re touching something real. Shame is not a stop sign—it\'s information that this area needs healing. Breathe, notice the shame, and keep going gently.'
      },
      {
        question: 'I\'m not feeling anything sexual. Is my body broken?',
        answer: 'No. Pelvic numbness is common, especially after trauma or in shame-based environments. Sensation returns with repeated practice. Keep rocking gently, consistently. Your pelvis will wake up. Patience is key.'
      },
      {
        question: 'What if I feel sexual arousal?',
        answer: 'This is healthy. Sexual energy is life force. Let it be present. You don\'t need to do anything with it—just let it exist. Over time, as pelvic armor softens, you\'ll have more access to desire and pleasure.'
      },
      {
        question: 'Can I do this if I\'ve experienced sexual trauma?',
        answer: 'Carefully. Your pelvic area may be locked to protect you. Gentle pelvic rocking can help, but if intense emotion or flashbacks arise, stop immediately and ground. Consider working with a trauma-informed therapist alongside this practice.'
      },
      {
        question: 'How often should I do this?',
        answer: 'Daily if possible. Even 2-3 minutes daily will gradually soften armor. Consistency matters more than duration.'
      }
    ]
  },

  {
    id: 'connected-breathing',
    name: 'Connected Breathing',
    shortDescription: 'Build charge. Activate emotion. Full-body release.',
    intention: 'Activate nervous system, build charge, facilitate emotional discharge',
    duration: { min: 5, max: 15 },
    difficulty: 'Intermediate',
    focusSegments: ['thoracic', 'diaphragmatic', 'all'],
    primaryMechanism: 'Controlled hyperventilation increasing O2/CO2 ratio, autonomic nervous system activation, emotional gateway opening',
    evidenceLevel: 'Moderate',
    safetyNotes: [
      'Can trigger hyperventilation or tetany (hand cramping)—this is temporary and safe, but slow down if intense',
      'Strong emotions may surface—this is the point, stay with it if you can',
      'If overwhelmed, slow breath or stop. You can always resume.'
    ],
    contraindications: [
      'Uncontrolled high blood pressure',
      'Heart arrhythmias or cardiac conditions',
      'Asthma (can be triggered)',
      'During acute panic (wait until stabilized)',
      'Pregnancy (use modified version)'
    ],

    explanation: {
      overview: `Connected Breathing is the "charge-building" practice. You breathe continuously (no pause between inhale and exhale) for 5-15 minutes, allowing your nervous system to activate and emotions to surface. It\'s based on Holotropic Breathwork and Reich\'s theories of charge/discharge. It\'s more intense than other practices—expect emotions, maybe tears, maybe rage or laughter. This is a "deep dive" practice.`,
      mechanism: `Normal breathing has pauses. Connected breathing removes those pauses, creating continuous activation. This increases oxygen and decreases CO2, shifting your nervous system toward sympathetic (activation) mode. Normally this would create anxiety, but combined with intention and safety, it opens emotional gateways—trauma, grief, rage, longing all can emerge for release. After emotional discharge, integration brings deep calm.`,
      benefits: [
        'Most powerful emotional release practice',
        'Breaks through emotional numbness quickly',
        'Full-body activation and tremoring',
        'Can facilitate trauma processing',
        'Deep calm and peace after integration'
      ],
      whenToUse: 'When you\'re ready for significant emotional work. After you\'ve practiced grounding. In a safe, private space. With time to rest afterward (integration).'
    },

    steps: [
      {
        order: 1,
        title: 'Setup: Lie Down',
        instructions: 'Lie on your back. Knees bent, feet flat on the floor. Arms at your sides, palms up. Make sure you\'re warm and safe. Close your eyes if comfortable.',
        duration: '30 seconds',
        cues: [
          'Comfortable position',
          'Knees bent',
          'Belly soft'
        ]
      },
      {
        order: 2,
        title: 'Set Intention',
        instructions: 'Take 3 normal breaths. Set a simple intention: "I\'m open to whatever wants to move through me" or "I release what no longer serves." Don\'t be rigid about it—just a gentle statement of openness.',
        duration: '30 seconds',
        cues: [
          'Quiet your mind',
          'Feel your body on the floor',
          'Notice any emotions already present'
        ]
      },
      {
        order: 3,
        title: 'Begin Connected Breathing',
        instructions: 'Open your mouth. Breathe in through your mouth. Immediately breathe out through your mouth (no pause between). Continue this cycle. Breathe into your belly first, then let it fill your chest. Make the breath full but not forced. Maintain a steady rhythm.',
        duration: '5-15 minutes (you choose based on comfort)',
        cues: [
          'Mouth open, jaw relaxed',
          'Connected—no pause between inhale and exhale',
          'Full breath but not hyperventilation',
          'Steady rhythm (can sing internally to maintain beat)'
        ],
        safety: 'If you feel tingling (especially hands/face), slow your breathing slightly. If hands cramp (tetany), shake them out and continue. This is temporary and harmless.'
      },
      {
        order: 4,
        title: 'Let Whatever Comes Come',
        instructions: 'As you breathe, emotions may surface. You might cry, feel rage, laugh, feel sadness. Your body might spontaneously move or tremor. All of this is correct. Don\'t judge it. Let it move through you. Keep breathing.',
        cues: [
          'What emotions are present?',
          'Let your body move if it wants to',
          'Sound is welcome (moaning, shouting, sobbing)',
          'Trust the process. Your nervous system knows what to do.'
        ],
        ifModified: 'If overwhelmed, slow your breath (longer exhales) or pause briefly. You can resume whenever ready.'
      },
      {
        order: 5,
        title: 'Close and Integrate',
        instructions: 'When you decide you\'re done (or after 5-15 min), close your mouth. Return to normal breathing. Lie still for at least 5 minutes. Eyes closed. Just breathe and rest. This integration is essential. Your nervous system is reorganizing.',
        duration: '5-10 minutes minimum',
        cues: [
          'Slow, natural breathing',
          'Notice the calm emerging',
          'Notice how different your body feels',
          'Rest fully. Don\'t rush to get up.'
        ],
        safety: 'Don\'t skip integration. This is when the nervous system consolidates the release and returns to calm. Skipping leads to agitation or re-armoring.'
      },
      {
        order: 6,
        title: 'Slowly Return',
        instructions: 'After full integration, slowly open your eyes. Wiggle your fingers and toes. Roll to one side. Slowly push yourself up to sitting. Sit for a moment. Then stand if ready.',
        cues: [
          'Move slowly. You may feel spacious or different.',
          'Drink water.',
          'Rest for the next hour if possible.'
        ]
      }
    ],

    commonQuestions: [
      {
        question: 'I\'m getting tingling in my hands and face. Is this dangerous?',
        answer: 'No. This is alkalosis from increased O2/CO2 ratio. It\'s temporary and harmless. Slow your breathing slightly. Shake your hands. It will pass. Continue at a gentler pace.'
      },
      {
        question: 'My hands are cramping (tetany). Should I stop?',
        answer: 'You can pause briefly, shake your hands, and resume. Or slow your breathing. Tetany is not dangerous—it\'s just a side effect of fast breathing. It goes away quickly.'
      },
      {
        question: 'Nothing happened. I didn\'t feel anything or cry.',
        answer: 'That\'s okay. Not everyone cries or discharges dramatically. Some people feel deep calm or subtle shifts. Trust what happened. Your nervous system knows what it needs. Try again next week.'
      },
      {
        question: 'I felt panic or fear. What should I do?',
        answer: 'This can happen if you have trauma. Slow your breathing immediately. Longer exhales (5-6 seconds) calm the nervous system. When calm, you can pause or continue gently. Or stop and ground. This is information that your nervous system needs gentler work.'
      },
      {
        question: 'How long should I do this?',
        answer: '5-15 minutes. Start with 5-7 minutes. As you become familiar, you can extend. But length isn\'t the goal—the practice is.'
      },
      {
        question: 'Should I do this daily?',
        answer: 'No. Once weekly or every 2 weeks is ideal. This is deep work. Your nervous system needs recovery time between sessions. Never do daily.'
      }
    ]
  },

  {
    id: 'extended-exhalation',
    name: 'Extended Exhalation',
    shortDescription: 'Calm your nervous system. Activate the vagal brake.',
    intention: 'Parasympathetic activation, vagal tone increase, stress reduction',
    duration: { min: 3, max: 5 },
    difficulty: 'Beginner',
    focusSegments: ['diaphragmatic', 'nervous-system'],
    primaryMechanism: 'Vagal afferent stimulation via extended exhale, parasympathetic activation, HRV increase',
    evidenceLevel: 'Strong',
    safetyNotes: [
      'Don\'t force the exhale—let it be smooth and natural',
      'Stop if you feel lightheaded'
    ],
    contraindications: [
      'None significant for healthy adults'
    ],

    explanation: {
      overview: `Extended Exhalation is the opposite of Connected Breathing. Instead of activating, it calms. When you exhale longer than you inhale, you stimulate your vagus nerve—specifically the parasympathetic (rest-and-digest) branch. This is backed by neuroscience (Polyvagal Theory). It\'s perfect for anxiety, as a complement to discharge work, or anytime you need to calm down.`,
      mechanism: `Your vagus nerve senses the breath. A long exhale signals to your brain: "All is well, slow down, rest." This shifts your autonomic nervous system from sympathetic (fight/flight) to parasympathetic (safe/calm). Your heart rate drops, digestion improves, anxiety decreases. This is vagal tone—your brain\'s ability to shift into calm.`,
      benefits: [
        'Immediate stress reduction (within 1 minute)',
        'Improves heart rate variability (HRV)',
        'Calms anxiety without dissociating',
        'Can be done anytime, anywhere',
        'No side effects'
      ],
      whenToUse: 'Anytime you feel anxious. After discharge work (to integrate). Before bed. Throughout the day for reset.'
    },

    steps: [
      {
        order: 1,
        title: 'Get Comfortable',
        instructions: 'Sit upright or lie down. Spine straight. Jaw relaxed. Rest your hands on your lap or belly. Close your eyes if comfortable, or soften your gaze.',
        duration: '10 seconds',
        cues: [
          'Comfortable position',
          'Upright spine',
          'Relaxed'
        ]
      },
      {
        order: 2,
        title: 'Normal Breath Baseline',
        instructions: 'Take 3 normal breaths to establish your baseline. Just notice your natural rhythm. Don\'t change anything yet.',
        duration: '20 seconds',
        cues: [
          'Notice your normal breath pattern',
          'No forcing'
        ]
      },
      {
        order: 3,
        title: 'Begin the Ratio',
        instructions: 'Inhale through your nose for 4 counts. Hold briefly (1 count). Exhale through your nose (or mouth) for 6-8 counts. The exhale is 1.5-2x longer than the inhale. This is the key.',
        duration: '3-5 minutes',
        cues: [
          'Inhale: 4 counts (or 3, if that feels better)',
          'Hold: 1 count (brief)',
          'Exhale: 6-8 counts (slow, smooth, complete)',
          'Repeat 10-15 cycles'
        ],
        safety: 'Don\'t strain. If 6-8 counts feels too long, do 4-5. The ratio matters more than the absolute count.'
      },
      {
        order: 4,
        title: 'Let Calm Emerge',
        instructions: 'As you continue, notice your body relaxing. Your shoulders drop. Your jaw loosens. Your mind settles. You might feel warm or heavy. This is parasympathetic activation.',
        cues: [
          'What\'s changing in your body?',
          'Feel your heart rate slowing',
          'Notice calm emerging without effort'
        ]
      },
      {
        order: 5,
        title: 'Return to Normal',
        instructions: 'After 3-5 minutes (10-15 cycles), gradually return to normal breathing. You can stop the ratio and just breathe naturally. Open your eyes. Notice the shift.',
        cues: [
          'How do you feel now vs. before?',
          'More calm? More grounded?',
          'Body different?'
        ]
      }
    ],

    commonQuestions: [
      {
        question: 'What if I can\'t exhale for 6-8 counts?',
        answer: 'That\'s fine. Start with what feels natural (like 4-5 counts). The ratio matters—exhale should be longer than inhale. As you practice, your lung capacity will improve.'
      },
      {
        question: 'Should I hold my breath?',
        answer: 'A brief 1-count hold is optional. If breath-holding triggers anxiety, skip the hold. Just exhale immediately after inhale.'
      },
      {
        question: 'I don\'t feel calm. Am I doing it wrong?',
        answer: 'Some people feel calm immediately; others take time. Keep practicing. The vagus nerve is like a muscle—it strengthens with repetition. After 3-5 sessions, you\'ll likely feel shifts.'
      },
      {
        question: 'Can I do this daily?',
        answer: 'Yes! Extended exhalation is safe daily. Morning and evening are ideal. Some people do it multiple times per day for anxiety.'
      },
      {
        question: 'Should I use this after Connected Breathing?',
        answer: 'Yes, perfect. After intense discharge work, extended exhalation helps with integration and prevents agitation. 5-10 minutes of extended exhalation after Connected Breathing is ideal.'
      }
    ]
  },

  {
    id: 'sound-movement',
    name: 'Sound + Movement Integration',
    shortDescription: 'Advanced discharge. Break armor with voice and vibration.',
    intention: 'Full-body armor release, emotional expression, advanced nervous system discharge',
    duration: { min: 5, max: 10 },
    difficulty: 'Advanced',
    focusSegments: ['oral', 'thoracic', 'diaphragmatic', 'pelvic', 'all'],
    primaryMechanism: 'Vibrational frequency breaking muscular armor, vocal expression of suppressed emotion, full-body neurogenic tremor',
    evidenceLevel: 'Emerging',
    safetyNotes: [
      'This is intense. Do only after solid grounding practice (weeks/months of prior work).',
      'Sound can trigger shame—lean into it, it\'s part of the armor',
      'You may sob, rage, scream. This is intentional. Private space is essential.',
      'If overwhelmed, stop, ground, breathe'
    ],
    contraindications: [
      'Active psychosis or mania',
      'Unresolved trauma (work with therapist first)',
      'Acute crisis state'
    ],

    explanation: {
      overview: `This is the most advanced practice in the MVP. It combines sound (vocalization), movement (shaking, thrashing, pelvic movement), and breath into a full-body discharge event. Based on Hyatt\'s "Undoing Yourself" and modern Somatic Experiencing, it\'s extraordinarily powerful for trauma release and armor breaking. It\'s NOT for beginners. You need solid grounding and emotional readiness first.`,
      mechanism: `Sound travels through the body as vibration, literally breaking rigid muscular patterns. Movement engages proprioception and allows frozen patterns to complete. Together, they create a "controlled catharsis"—your nervous system discharges years of held trauma and emotion. The result is often profound calm and freedom.`,
      benefits: [
        'Most powerful single-session armor release',
        'Completes frozen trauma responses',
        'Deep emotional purging',
        'Can shift identity and self-perception',
        'Often produces lasting peace and presence'
      ],
      whenToUse: 'Only after months of consistent grounding and breathing work. In a very safe, private space. With therapist support ideally. This is not beginner material.'
    },

    steps: [
      {
        order: 1,
        title: 'Prepare: Space & Safety',
        instructions: 'You need a private, quiet space. No neighbors who will hear. Close doors, windows. Make sure you won\'t be interrupted. Have water nearby. This is not a casual practice.',
        duration: 'Setup (2-3 min)',
        cues: [
          'Private space (apartment neighbors won\'t complain)',
          'No interruptions',
          'Warm enough',
          'Water nearby'
        ]
      },
      {
        order: 2,
        title: 'Ground First',
        instructions: 'Start with Standing Meditation (3-5 min). Get grounded. Feel your feet. Establish safety. You need a strong ground for this work.',
        duration: '3-5 minutes',
        cues: [
          'Feel your feet clearly',
          'Nervous system calm',
          'Ready to open'
        ]
      },
      {
        order: 3,
        title: 'Begin with Sound',
        instructions: 'Stand or sit. Open your mouth. Make a sound. Start with "AHHHHH" (from your chest, not throat). Let the sound be rough, raw, honest. Don\'t judge it. This is emotional expression, not singing.',
        duration: '1-2 minutes',
        cues: [
          'Sound from your chest (heart-center)',
          'Raw, not polished',
          'Let emotion into the sound',
          'Can be sad, angry, longing, joy'
        ],
        safety: 'Shame will arise ("I sound ridiculous"). That\'s the armor. Breathe, acknowledge shame, keep sounding.'
      },
      {
        order: 4,
        title: 'Add Movement',
        instructions: 'As you sound, let your body move. Shake your limbs. Rock your pelvis. Swing your arms. Your body knows what it needs. Don\'t choreograph it—just let it move. Sound and movement together.',
        duration: '2-3 minutes',
        cues: [
          'Loose, uninhibited movement',
          'Let your whole body shake',
          'Movement and sound together',
          'Authenticity, not performance'
        ],
        ifModified: 'If stuck, try: pelvic thrusting, arm flailing, full-body convulsing, thrashing. These are all acceptable.'
      },
      {
        order: 5,
        title: 'Intensify',
        instructions: 'If you feel ready, go bigger. Louder sound. Wider movement. Stomp your feet. Punch pillows (safely). Shake harder. Let anything that wants to come, come. This can last 3-5 more minutes.',
        duration: '3-5 minutes (or until you peak)',
        cues: [
          'What wants to come through?',
          'Anger? Grief? Longing? Let it.',
          'Full expression',
          'Trust your nervous system'
        ],
        safety: 'Channel intensity safely—pillows are fine, not people or walls.'
      },
      {
        order: 6,
        title: 'Let the Peak Subside',
        instructions: 'Eventually, the intensity naturally decreases. Sound becomes quieter. Movement slows. Your body knows when it\'s complete. Let it wind down naturally. Don\'t force.',
        duration: '1-2 minutes',
        cues: [
          'Movement naturally slowing',
          'Sound quieting',
          'Feeling the shift'
        ]
      },
      {
        order: 7,
        title: 'Deep Integration',
        instructions: 'Lie down. Still. Close eyes. 10+ minutes of integration. Your nervous system is reorganizing. This is essential. Don\'t rush it.',
        duration: '10-15 minutes',
        cues: [
          'Lie flat',
          'Slow breathing',
          'Just rest',
          'Let calm emerge'
        ],
        safety: 'Integration is NOT optional. Skipping leads to agitation. Rest fully.'
      }
    ],

    commonQuestions: [
      {
        question: 'Is this safe? It sounds intense.',
        answer: 'Yes, it\'s safe when you\'re grounded first. The intensity is the point. Your body won\'t do more than it can handle. But do this only after months of prior grounding work, not as your first practice.'
      },
      {
        question: 'What if I cry uncontrollably?',
        answer: 'Cry. This is grief releasing. Let it flow. Crying is the body\'s way of completing emotional overwhelm. It\'s one of the most healing responses.'
      },
      {
        question: 'What if I feel rage and want to scream?',
        answer: 'Scream. Safely. This is suppressed aggression releasing. Rage is life force. Let it move. It\'s not violence—it\'s expression.'
      },
      {
        question: 'Is integration really necessary?',
        answer: 'Yes. Without integration, you may feel agitated or re-armored afterward. With integration, you feel deeply peaceful and free. Always integrate at least 10 minutes.'
      },
      {
        question: 'How often can I do this?',
        answer: 'Once a month, maximum. This is profound work. Your nervous system needs recovery. Too frequent can dysregulate you. Monthly is ideal.'
      },
      {
        question: 'Should I have a therapist before doing this?',
        answer: 'Ideally yes, especially if you have trauma history. This practice can mobilize deep material. Having professional support nearby is wise. At minimum, tell a trusted friend you\'re doing this.'
      }
    ]
  }
];

/**
 * Chatbot quick-reply buttons (context-dependent)
 * These appear as quick-access buttons in the chatbot sidebar
 */
export const universalChatbotQueries = [
  { text: 'I feel numb or disconnected', icon: '😶' },
  { text: 'I feel panicked or overwhelmed', icon: '😰' },
  { text: 'Is this normal?', icon: '❓' },
  { text: 'Can I modify this?', icon: '🛠️' },
  { text: 'Safety concerns', icon: '⚠️' },
  { text: 'How often should I do this?', icon: '📅' },
  { text: 'I\'m not feeling anything', icon: '😐' }
];
