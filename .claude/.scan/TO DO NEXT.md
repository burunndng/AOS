                                                                                             
  2. Fix the remaining ~12 failing tests  
  We know the test suite still has failures beyond the ones we fixed. A focused session to get to ~420+/429 passing would give you a solid safety net before any new
  feature work.                          

  3. schemaTherapyService refactor completion
  3,029-line .original.ts behind a shim is a real long-term hazard. A session to either properly integrate it or at minimum add a prominent // DO NOT DELETE guard
  comment and document the migration path.

  4. Bundle size deep-dive
  The main chunk is 1,784 KB because contexts + services can't be split without circular dep errors. A focused session with proper circular dep analysis could find the
  actual culprit and unlock real bundle reduction (potentially -300-400 KB), improving initial load time on mobile.

  My recommendation: Start with #2 (tests) — both are low-risk, high-confidence wins. #3 and #4 are more exploratory.

                        
● Bash(npx vitest run 2>&1 | grep "FAIL\|✗\|× " | head -30)                                                                                                              
  ⎿   FAIL  tests/components/IFSWizard.smoke.test.tsx > IFSWizard > renders the intro screen when isOpen is true and no draft is provided
      FAIL  tests/components/IFSWizard.smoke.test.tsx > IFSWizard > renders the Begin Session button on the intro screen                                                 
      FAIL  tests/components/IFSWizard.smoke.test.tsx > IFSWizard > renders the close button with correct aria-label on intro screen
     … +15 lines (ctrl+o to expand)                                                                                                                                      
  ⎿  (timeout 1m)                                                                                                                                                        
                                                                                                                                                                         
● 17 failing tests across 6 files:                                                                                                                                       
                                                                                                                                                                         
  ┌───────────────────────────────────────┬──────────┬───────────────────────────────────────────┐                                                                       
  │                 File                  │ Failures │               Likely cause                │                                  
  ├───────────────────────────────────────┼──────────┼───────────────────────────────────────────┤                                                                       
  │ IFSWizard.smoke.test.tsx              │ 7        │ Probably missing context provider or mock │
  ├───────────────────────────────────────┼──────────┼───────────────────────────────────────────┤                                  
  │ InteroceptionWizard.smoke.test.tsx    │ 2        │ Same                                      │
  ├───────────────────────────────────────┼──────────┼───────────────────────────────────────────┤
  │ SchemaReflectionWizard.smoke.test.tsx │ 5        │ Same                                      │
  ├───────────────────────────────────────┼──────────┼───────────────────────────────────────────┤
  │ CulturalShadowExcavator.test.tsx      │ 1        │                                           │
  ├───────────────────────────────────────┼──────────┼───────────────────────────────────────────┤
  │ LifeArchitectureWizard.test.tsx       │ 1        │                                           │
  ├───────────────────────────────────────┼──────────┼───────────────────────────────────────────┤
  │ RelationalFieldMapper.test.tsx        │ 1        │                                           │
  └───────────────────────────────────────┴──────────┴───────────────────────────────────────────┘

  The bottom 3 were already failing before this session. The top 3 are likely the same ToastProvider issue — those test files may not use test-utils.tsx and render
  directly with @testing-library/react. Quick fix next session: update those test files to import from tests/utils/test-utils.tsx instead of @testing-library/react.


