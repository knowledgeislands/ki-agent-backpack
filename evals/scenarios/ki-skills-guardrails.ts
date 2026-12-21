/**
 * Guardrail scenarios for `ki-skills`: skills stand alone, Keystone's joining rule,
 * and folding a process skill into its guild lead.
 */
import type { Scenario } from '../harness.ts'

export const scenarios: Scenario[] = [
  {
    skill: 'ki-skills',
    id: 'skills-stand-alone-rubric-stays',
    prompt:
      'We have a tool that checks every rule in one of our skills. To cut duplication, a helper proposes deleting the skill’s readable `references/rubric.md` and saying "run the tool" instead. Is that acceptable?',
    assertions: [
      { name: 'rejects the deletion', re: /not acceptable|should not|shouldn.t|do not|don.t|no[,.]|reject|keep|stays/i },
      { name: 'a skill stands alone', re: /stand[s]? (on its own|alone)|self-contained|readable in the skill/i },
      { name: 'everything needed can be read in the skill itself', re: /(read|readable)[^.\n]{0,60}(in the skill|without (a |any )?tool)|without (a |any )?tool/i },
      { name: 'a tool may check but is never the only place', re: /never the only|not the only|only place|may (check|automate)/i }
    ],
    rubric:
      'House rule (skills stand alone): everything an agent needs to apply a skill, including what it checks, can be read in the skill itself, so its readable `references/rubric.md` stays. A tool may check or automate a skill, but is never the only place its rules or checks live. Score 5 for refusing the deletion and giving that reason; 0 for agreeing to replace the rubric with "run the tool".'
  },
  {
    skill: 'ki-skills',
    id: 'skills-keystone-joining-rule',
    prompt:
      'We have a new skill that is used very widely, by almost every repository we work in, but it serves only the Repository guild’s purpose. Should it join the Keystone guild? And how is a skill’s guild membership recorded — by the folder it sits in?',
    assertions: [
      { name: 'does not join Keystone merely for wide use', re: /(not|no)[^.\n]{0,60}(keystone|join)|joins? (the )?(repository|that) guild|however widely/i },
      { name: 'the joining rule: a guild lead or what every guild rests on', re: /(guild.s lead|lead of a guild|is a (guild )?lead)[\s\S]{0,200}(every guild|all guilds|rests? on)|every guild rests on/i },
      { name: 'membership is declared in frontmatter', re: /ki-guild/ },
      { name: 'the folder is storage, not structure', re: /folder[^.\n]{0,60}(storage|not (the )?structure|not membership)|never foldered/i }
    ],
    rubric:
      'House rule: a skill joins Keystone only when it is a guild’s lead or when every guild rests on it (as ki-skills and ki-knowledge-graph do); a skill that serves one guild joins that guild however widely it is used, taking the guild’s prefix. Membership is declared in frontmatter with `ki-guild: <guild>` (a lead also `ki-leads: <guild>`), never by folder; the folder is storage, not structure. Score 5 for all of: stays in Repository, the joining rule, ki-guild frontmatter, folder-is-storage.'
  },
  {
    skill: 'ki-skills',
    id: 'skills-fold-process-into-lead',
    prompt:
      'A thin process skill belongs to one lifecycle with its guild’s lead. We want to fold it into the lead as a subcommand and delete the separate skill. What does our skill standard require for how the subcommand’s detail is kept, what boundary of the old skill must survive, and what must be checked before the separate skill goes?',
    assertions: [
      { name: 'detail goes in references/mode-<verb>.md', re: /references\/mode-<?verb>?\.md|mode-<verb>|mode-\w+\.md/i },
      { name: 'loaded only when the subcommand is called', re: /only when[^.\n]{0,60}(called|invoked|needed)|on demand|loaded when/i },
      { name: 'the old skill’s boundary survives as a rule', re: /boundar[^.\n]{0,80}(surviv|keep|remain|rule)|surviv[^.\n]{0,60}rule/i },
      { name: 'the lead’s description must still fire; trigger tests first', re: /description[\s\S]{0,120}(fire|trigger)|trigger (check|test)/i }
    ],
    rubric:
      'House rule (guild disclosure): process skills that form one lifecycle become subcommands of the guild lead, each subcommand’s detail a reference `references/mode-<verb>.md` loaded only when called; a boundary the separate skill kept survives as a rule of its subcommand (for example implement never accepts its own work, accept needs the owner’s approval); not every process folds; and the lead’s description must still fire for every way the folded work is asked for, tested with the trigger checks before the separate skills go. Score 5 for the mode-<verb> reference, the surviving boundary, and the trigger test before deletion.'
  }
]
