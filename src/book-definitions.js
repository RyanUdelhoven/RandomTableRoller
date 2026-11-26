// Explicit encounter marker mappings and field bindings, verified against the four PDFs.
// The book-4 hierarchy diagram reverses markers 7/8; encounter-page markers govern selection.
export const bookDefinitions = [
  {
    "id": "eti-1",
    "category": "Knock knock!",
    "sourceStatus": "pdf-verified",
    "encounters": [
      {
        "tableId": "eti-1-p4",
        "number": 1,
        "pages": [
          4,
          5
        ],
        "template": [
          "The knock was almost too soft to hear. The clenched little fist rapped again, and a small voice croaked out “it’s me… the goblin outside…” The little goblin named ",
          {
            "rollId": "eti-1-p4-roll-1"
          },
          " is here to ask for ",
          {
            "rollId": "eti-1-p4-roll-2"
          },
          ". But this goblin ",
          {
            "rollId": "eti-1-p4-roll-3"
          },
          "…"
        ],
        "bonuses": [
          {
            "id": "eti-1-p4-option-1",
            "text": "The goblin is d4: 1. stinky 2. caked in mud 3. very hungry 4. telling jokes (badly)",
            "kind": "dice",
            "rollIds": [
              "eti-1-p4-bonus-3"
            ]
          },
          {
            "id": "eti-1-p4-option-2",
            "text": "Two goblins at the door! Roll again, each wants something different…",
            "kind": "encounter",
            "label": "Second goblin"
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-1-p6",
        "number": 2,
        "pages": [
          6,
          7
        ],
        "template": [
          "That was an intense boss fight! At least it’s over… Just then the body of the boss monster cracks open and from within emerges ",
          {
            "rollId": "eti-1-p6-roll-1"
          },
          ". This new threat immediately ",
          {
            "rollId": "eti-1-p6-roll-2"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-1-p6-option-1",
            "text": "What emerges seems d4: 1. to laugh 2. surprised 3. familiar 4. to weep",
            "kind": "dice",
            "rollIds": [
              "eti-1-p6-bonus-2"
            ]
          },
          {
            "id": "eti-1-p6-option-2",
            "text": "The next boss fight will end the same way…",
            "kind": "note"
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-1-p8",
        "number": 3,
        "pages": [
          8,
          9
        ],
        "template": [
          "The party couldn’t resist stealing ",
          {
            "rollId": "eti-1-p8-roll-1"
          },
          ". They just didn’t realize ",
          {
            "rollId": "eti-1-p8-roll-2"
          },
          " would be after them as a result…"
        ],
        "bonuses": [
          {
            "id": "eti-1-p8-option-1",
            "text": "What they took is d4: 1. trackable 2. a trap 3. talking 4. cursed",
            "kind": "dice",
            "rollIds": [
              "eti-1-p8-bonus-2"
            ]
          },
          {
            "id": "eti-1-p8-option-2",
            "text": "Reverse it! The threat is asking for help stealing a particular treasure…",
            "kind": "note"
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-1-p10",
        "number": 4,
        "pages": [
          10,
          11
        ],
        "template": [
          "What a beautiful day! Perfect for a lovely walk– All of a sudden, the party is scooped up by a ",
          {
            "rollId": "eti-1-p10-roll-1"
          },
          " without warning. Soon enough they find out they were grabbed because ",
          {
            "rollId": "eti-1-p10-roll-2"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-1-p10-option-1",
            "text": "The journey d4: 1. takes hours 2. is interrupted 3. is illusory 4. is peaceful",
            "kind": "dice",
            "rollIds": [
              "eti-1-p10-bonus-2"
            ]
          },
          {
            "id": "eti-1-p10-option-2",
            "text": "Roll for a second SURPRISE THREAT. This one tries to save the party.",
            "kind": "repeat",
            "rollIds": [
              "eti-1-p10-roll-1"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-1-p12",
        "number": 5,
        "pages": [
          12,
          13
        ],
        "template": [
          "Everyone stopped to listen to the sound of ",
          {
            "rollId": "eti-1-p12-roll-2"
          },
          " coming from ",
          {
            "rollId": "eti-1-p12-roll-1"
          },
          ". Turns out the sound was ultimately caused by ",
          {
            "rollId": "eti-1-p12-roll-3"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-1-p12-option-1",
            "text": "The sound comes d4: 1. at midnight 2. ever closer 3. like music 4. each full moon",
            "kind": "dice",
            "rollIds": [
              "eti-1-p12-bonus-3"
            ]
          },
          {
            "id": "eti-1-p12-option-2",
            "text": "Roll another d12 NEARBY, because A SURPRISE is trying to go there.",
            "kind": "repeat",
            "rollIds": [
              "eti-1-p12-roll-1"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-1-p16",
        "number": 6,
        "pages": [
          16,
          17
        ],
        "template": [
          "Even the cultists were shocked when out of the portal came ",
          {
            "rollId": "eti-1-p16-roll-1"
          },
          ". After all, the ritual instructions were clear. They said it would be ",
          {
            "rollId": "eti-1-p16-roll-2"
          },
          "!"
        ],
        "bonuses": [
          {
            "id": "eti-1-p16-option-1",
            "text": "They also pull the party through the portal!",
            "kind": "note"
          },
          {
            "id": "eti-1-p16-option-2",
            "text": "Roll a second SUCH A THING. It’s here to help defeat the first one!",
            "kind": "repeat",
            "rollIds": [
              "eti-1-p16-roll-1"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-1-p18",
        "number": 7,
        "pages": [
          18,
          19
        ],
        "template": [
          "Sure, it’s cute now! That’s why the party keeps feeding it. Look at those cute ",
          {
            "rollId": "eti-1-p18-roll-1"
          },
          ". Too bad it eats ",
          {
            "rollId": "eti-1-p18-roll-2"
          },
          ". Also it stopped being cute as soon as it ",
          {
            "rollId": "eti-1-p18-roll-3"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-1-p18-option-1",
            "text": "Every day, re-roll d12 NOT FOOD. It’s cravings are changing!",
            "kind": "scheduled",
            "rollIds": [
              "eti-1-p18-roll-2"
            ]
          },
          {
            "id": "eti-1-p18-option-2",
            "text": "After d20 days it transforms into its humanoid form. The curse is broken!",
            "kind": "dice",
            "rollIds": [
              "eti-1-p18-days"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-1-p20",
        "number": 8,
        "pages": [
          20,
          21
        ],
        "template": [
          "The party’s cleaned out its share of giant rats. That would be a breeze right now! This house is full of ",
          {
            "rollId": "eti-1-p20-roll-1"
          },
          ". Apparently they showed up after the owner brought ",
          {
            "rollId": "eti-1-p20-roll-2"
          },
          " home with them."
        ],
        "bonuses": [
          {
            "id": "eti-1-p20-option-1",
            "text": "The SOMETHING ODD came from a d4: 1. market 2. beach 3. tomb 4. contest",
            "kind": "dice",
            "rollIds": [
              "eti-1-p20-bonus-2"
            ]
          },
          {
            "id": "eti-1-p20-option-2",
            "text": "Soon the NOT GIANT RATS will claim it was actually their house first.",
            "kind": "note"
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-1-p22",
        "number": 9,
        "pages": [
          22,
          23
        ],
        "template": [
          "Folks noticed the ",
          {
            "rollId": "eti-1-p22-roll-1"
          },
          " around town long before they saw the undead ",
          {
            "rollId": "eti-1-p22-roll-2"
          },
          ". Looks like the newest member of town is a necromancer trying to ",
          {
            "rollId": "eti-1-p22-roll-3"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-1-p22-option-1",
            "text": "The necromancer was d4: 1. new to town 2. possessed 3. the priest 4. in love",
            "kind": "dice",
            "rollIds": [
              "eti-1-p22-bonus-3"
            ]
          },
          {
            "id": "eti-1-p22-option-2",
            "text": "The necromancer was following detailed instructions on elegant parchment.",
            "kind": "note"
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-1-p24",
        "number": 10,
        "pages": [
          24,
          25
        ],
        "template": [
          "The mage really impressed everyone when they conjured ",
          {
            "rollId": "eti-1-p24-roll-1"
          },
          ". No doubt they’re creative! But also a bit careless. The mage sent them off to ",
          {
            "rollId": "eti-1-p24-roll-2"
          },
          " so help was called for."
        ],
        "bonuses": [
          {
            "id": "eti-1-p24-option-1",
            "text": "The mage was d4: 1. distracted 2. blackmailed 3. curious 4. nefarious",
            "kind": "dice",
            "rollIds": [
              "eti-1-p24-bonus-2"
            ]
          }
        ],
        "example": null
      }
    ],
    "otherTableIds": [
      "eti-1-p2",
      "eti-1-p26"
    ]
  },
  {
    "id": "eti-2",
    "category": "Strange Growings On",
    "sourceStatus": "pdf-verified",
    "encounters": [
      {
        "tableId": "eti-2-p4",
        "number": 1,
        "pages": [
          4,
          5
        ],
        "template": [
          "Strange things have been growing up out of the ground in town. Most notably the ",
          {
            "rollId": "eti-2-p4-roll-1"
          },
          ". It seems to react strongly to ",
          {
            "rollId": "eti-2-p4-roll-2"
          },
          ". And it seems a ",
          {
            "rollId": "eti-2-p4-roll-3"
          },
          " is responsible."
        ],
        "bonuses": [
          {
            "id": "eti-2-p4-option-1",
            "text": "The STIMULI cause it to d4: 1. grow rapidly 2. lash out 3. wither away 4. relocate",
            "kind": "dice",
            "rollIds": [
              "eti-2-p4-bonus-3"
            ]
          },
          {
            "id": "eti-2-p4-option-2",
            "text": "Townsfolk d4: 1. are oblivious 2. welcome the growth 3. left 4. blame the party",
            "kind": "dice",
            "rollIds": [
              "eti-2-p4-bonus-4"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-2-p6",
        "number": 2,
        "pages": [
          6,
          7
        ],
        "template": [
          "While traveling to their destination, the party stumbles across the ruins of a ",
          {
            "rollId": "eti-2-p6-roll-1"
          },
          ". It’s particularly off-putting that it’s ",
          {
            "rollId": "eti-2-p6-roll-2"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-2-p6-option-1",
            "text": "Walking away, the party d4: 1. forgets 2. returns 3. is cursed 4. is pursued",
            "kind": "dice",
            "rollIds": [
              "eti-2-p6-bonus-2"
            ]
          },
          {
            "id": "eti-2-p6-option-2",
            "text": "A voice calls out d4: 1. welcomingly 2. with a request 3. threateningly 4. in fear",
            "kind": "dice",
            "rollIds": [
              "eti-2-p6-bonus-3"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-2-p8",
        "number": 3,
        "pages": [
          8,
          9
        ],
        "template": [
          "The party pokes around an abandoned hunter’s camp. They find a ",
          {
            "rollId": "eti-2-p8-roll-1"
          },
          " and are unnerved. Then ",
          {
            "rollId": "eti-2-p8-roll-2"
          },
          " approaches, and everything becomes clearer because they ",
          {
            "rollId": "eti-2-p8-roll-3"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-2-p8-option-1",
            "text": "At the camp they find d4: 1. gold 2. magic arrows 3. a map 4. magic armor",
            "kind": "dice",
            "rollIds": [
              "eti-2-p8-bonus-3"
            ]
          },
          {
            "id": "eti-2-p8-option-2",
            "text": "That SOMEONE was once a d4: 1. relative 2. hero 3. god 4. sworn enemy",
            "kind": "dice",
            "rollIds": [
              "eti-2-p8-bonus-4"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-2-p10",
        "number": 4,
        "pages": [
          10,
          11
        ],
        "template": [
          "The new religious temple is freaking everyone out. They follow the god of ",
          {
            "rollId": "eti-2-p10-roll-1"
          },
          " and ",
          {
            "rollId": "eti-2-p10-roll-2"
          },
          ". And it’s really troubling specifically when they ",
          {
            "rollId": "eti-2-p10-roll-3"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-2-p10-option-1",
            "text": "To them, the party’s d4: 1. recruitable 2. damned 3. a holy trial 4. insignificant",
            "kind": "dice",
            "rollIds": [
              "eti-2-p10-bonus-3"
            ]
          },
          {
            "id": "eti-2-p10-option-2",
            "text": "Turns out their god is d4: 1. pleased 2. angered 3. an illusion 4. a trick",
            "kind": "dice",
            "rollIds": [
              "eti-2-p10-bonus-4"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-2-p12",
        "number": 5,
        "pages": [
          12,
          13
        ],
        "template": [
          "The truly captivating thing about the mage’s tower was how ",
          {
            "rollId": "eti-2-p12-roll-2"
          },
          ". This would help with the mage’s ultimate goal, which was to finally be able to ",
          {
            "rollId": "eti-2-p12-roll-1"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-2-p12-option-1",
            "text": "About ACHIEVE A THING, the mage is d4: 1. guilty 2. discreet 3. desperate 4. proud",
            "kind": "dice",
            "rollIds": [
              "eti-2-p12-bonus-2"
            ]
          },
          {
            "id": "eti-2-p12-option-2",
            "text": "A second mage tries to prevent ACHIEVE A THING. It’s a wizard fight!",
            "kind": "note"
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-2-p16",
        "number": 6,
        "pages": [
          16,
          17
        ],
        "template": [
          "Before leaving, the grizzled captain warned them of a dangerous island where ",
          {
            "rollId": "eti-2-p16-roll-1"
          },
          ". The water that way is ",
          {
            "rollId": "eti-2-p16-roll-2"
          },
          ". But folks still try because it’s the only place to find the ",
          {
            "rollId": "eti-2-p16-roll-3"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-2-p16-option-1",
            "text": "The island is populated by d4: 1. barbarians 2. shipwrecked 3. dead 4. giant lizards",
            "kind": "dice",
            "rollIds": [
              "eti-2-p16-bonus-3"
            ]
          },
          {
            "id": "eti-2-p16-option-2",
            "text": "The island guide’s looking for a d4: 1. castaway 2. treasure 3. hole 4. soul",
            "kind": "dice",
            "rollIds": [
              "eti-2-p16-bonus-4"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-2-p18",
        "number": 7,
        "pages": [
          18,
          19
        ],
        "template": [
          "Everyone loves a tall tale. One popular urban legend says ",
          {
            "rollId": "eti-2-p18-roll-1"
          },
          ". Even crazier, the truth of the legend is it’s ",
          {
            "rollId": "eti-2-p18-roll-2"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-2-p18-option-1",
            "text": "The party learns of the story from a d4: 1. stage play 2. drunk 3. book 4. nightmare",
            "kind": "dice",
            "rollIds": [
              "eti-2-p18-bonus-2"
            ]
          },
          {
            "id": "eti-2-p18-option-2",
            "text": "Keeping it hidden is the d4: 1. assassin’s guild 2. king’s guard 3. lich 4. gods",
            "kind": "dice",
            "rollIds": [
              "eti-2-p18-bonus-3"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-2-p20",
        "number": 8,
        "pages": [
          20,
          21
        ],
        "template": [
          "Anyone who hears this one particular song ",
          {
            "rollId": "eti-2-p20-roll-1"
          },
          ". Rumor has it the composer ",
          {
            "rollId": "eti-2-p20-roll-2"
          },
          ", though they are, for the moment, ",
          {
            "rollId": "eti-2-p20-roll-3"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-2-p20-option-1",
            "text": "It will soon be played at a d4: 1. coronation 2. funeral 3. school 4. wedding",
            "kind": "dice",
            "rollIds": [
              "eti-2-p20-bonus-3"
            ]
          },
          {
            "id": "eti-2-p20-option-2",
            "text": "The song’s music sheets are d4: 1. leather 2. gold 3. ethereal 4. leaves",
            "kind": "dice",
            "rollIds": [
              "eti-2-p20-bonus-4"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-2-p22",
        "number": 9,
        "pages": [
          22,
          23
        ],
        "template": [
          "One bounty stands out! It’s for ",
          {
            "rollId": "eti-2-p22-roll-1"
          },
          " and offers a lot of gold because they’re ",
          {
            "rollId": "eti-2-p22-roll-2"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-2-p22-option-1",
            "text": "They find the bounty sheet in d4: 1. their room 2. loot 3. a bottle 4. a trade",
            "kind": "dice",
            "rollIds": [
              "eti-2-p22-bonus-2"
            ]
          },
          {
            "id": "eti-2-p22-option-2",
            "text": "Roll two sets, and the party has to pick which one to pursue. Make it matter!",
            "kind": "encounter",
            "label": "Second bounty"
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-2-p24",
        "number": 10,
        "pages": [
          24,
          25
        ],
        "template": [
          "Folks lined up to see new art display. It raised eyebrows how their ",
          {
            "rollId": "eti-2-p24-roll-1"
          },
          " because the artist ",
          {
            "rollId": "eti-2-p24-roll-2"
          },
          ". They ran when the art ",
          {
            "rollId": "eti-2-p24-roll-3"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-2-p24-option-1",
            "text": "The artist seems d4: 1. clueless 2. uncaring 3. devastated 4. corrupt",
            "kind": "dice",
            "rollIds": [
              "eti-2-p24-bonus-3"
            ]
          }
        ],
        "example": null
      }
    ],
    "otherTableIds": [
      "eti-2-p2",
      "eti-2-p26"
    ]
  },
  {
    "id": "eti-3",
    "category": "Don't Touch That!",
    "sourceStatus": "pdf-verified",
    "encounters": [
      {
        "tableId": "eti-3-p4",
        "number": 1,
        "pages": [
          4,
          5
        ],
        "template": [
          "Of course that magic item was never going to be safe to use. It came from ",
          {
            "rollId": "eti-3-p4-roll-1"
          },
          "! Plus, it’s always ",
          {
            "rollId": "eti-3-p4-roll-2"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-3-p4-option-1",
            "text": "The party acquired the item via d4: 1. theft / 2. trade / 3. looting / 4. payment",
            "kind": "dice",
            "rollIds": [
              "eti-3-p4-bonus-2"
            ]
          },
          {
            "id": "eti-3-p4-option-2",
            "text": "They must travel to d12 YOU KNOW WHERE to dispel the curse.",
            "kind": "repeat",
            "rollIds": [
              "eti-3-p4-roll-1"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-3-p6",
        "number": 2,
        "pages": [
          6,
          7
        ],
        "template": [
          "The relic is awe-inspiring, how it ",
          {
            "rollId": "eti-3-p6-roll-1"
          },
          ". It’s safe now at the ",
          {
            "rollId": "eti-3-p6-roll-2"
          },
          ", but came from the ",
          {
            "rollId": "eti-3-p6-roll-3"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-3-p6-option-1",
            "text": "The relic has a d4: 1. twin / 2. living creator / 3. destiny / 4. soul",
            "kind": "dice",
            "rollIds": [
              "eti-3-p6-bonus-3"
            ]
          },
          {
            "id": "eti-3-p6-option-2",
            "text": "The relic is the only way to gain access to d12 ELSEWHERE.",
            "kind": "unverified",
            "label": "ELSEWHERE table — source needed"
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-3-p8",
        "number": 3,
        "pages": [
          8,
          9
        ],
        "template": [
          "Wildflowers make great components, especially the ones the botanist found ",
          {
            "rollId": "eti-3-p8-roll-1"
          },
          ". They cause both ",
          {
            "rollId": "eti-3-p8-roll-2"
          },
          " and ",
          {
            "rollId": "eti-3-p8-roll-3"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-3-p8-option-1",
            "text": "Items made with it attract d4: 1. monsters / 2. curses / 3. botanists / 4. the rot",
            "kind": "dice",
            "rollIds": [
              "eti-3-p8-bonus-3"
            ]
          },
          {
            "id": "eti-3-p8-option-2",
            "text": "Roll two. One to make a poison, and the other to be the antidote.",
            "kind": "encounter",
            "label": "Antidote"
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-3-p10",
        "number": 4,
        "pages": [
          10,
          11
        ],
        "template": [
          "We had a bad feeling when we spotted the ",
          {
            "rollId": "eti-3-p10-roll-1"
          },
          ". But we knew things were really serious when it was used to ",
          {
            "rollId": "eti-3-p10-roll-2"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-3-p10-option-1",
            "text": "It’s triggered by the d4: 1. moon / 2. chants / 3. king’s death / 4. green flames",
            "kind": "dice",
            "rollIds": [
              "eti-3-p10-bonus-2"
            ]
          },
          {
            "id": "eti-3-p10-option-2",
            "text": "It’s owned by d4: 1. simple crooks / 2. scholars / 3. orphans / 4. pirates",
            "kind": "dice",
            "rollIds": [
              "eti-3-p10-bonus-3"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-3-p12",
        "number": 5,
        "pages": [
          12,
          13
        ],
        "template": [
          "The only evidence of their life’s work was the ",
          {
            "rollId": "eti-3-p12-roll-1"
          },
          " they left behind. It was to be used ",
          {
            "rollId": "eti-3-p12-roll-2"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-3-p12-option-1",
            "text": "The work was yet to be d4: 1. finished / 2. auctioned / 3. discovered / 4. tested",
            "kind": "dice",
            "rollIds": [
              "eti-3-p12-bonus-2"
            ]
          },
          {
            "id": "eti-3-p12-option-2",
            "text": "Their protege was working against them. (Roll again!)",
            "kind": "encounter",
            "label": "Protege’s work"
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-3-p15",
        "number": 6,
        "pages": [
          15,
          16
        ],
        "template": [
          "In addition to payment for the quest, the party was given ",
          {
            "rollId": "eti-3-p15-roll-1"
          },
          ". Supposedly it was once used to help someone ",
          {
            "rollId": "eti-3-p15-roll-2"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-3-p15-option-1",
            "text": "This trinket was d4: 1. part of a set / 2. cursed / 3. used by a god / 4. just made",
            "kind": "dice",
            "rollIds": [
              "eti-3-p15-bonus-2"
            ]
          },
          {
            "id": "eti-3-p15-option-2",
            "text": "The trinket came with a d4: 1. contract / 2. nametag / 3. threat / 4. warning",
            "kind": "dice",
            "rollIds": [
              "eti-3-p15-bonus-3"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-3-p17",
        "number": 7,
        "pages": [
          17,
          18
        ],
        "template": [
          "The traveling merchant held up a potion. “Believe it or not, it’s ",
          {
            "rollId": "eti-3-p17-roll-1"
          },
          " in a bottle! But be careful, drink too much and you’ll ",
          {
            "rollId": "eti-3-p17-roll-2"
          },
          "!”"
        ],
        "bonuses": [
          {
            "id": "eti-3-p17-option-1",
            "text": "Best part! It only costs you d4: 1. 1 silver / 2. 500 gold / 3. a favor / 4. a secret",
            "kind": "dice",
            "rollIds": [
              "eti-3-p17-bonus-2"
            ]
          },
          {
            "id": "eti-3-p17-option-2",
            "text": "Roll a second potion. One acts as the antidote to the other!",
            "kind": "encounter",
            "label": "Antidote potion"
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-3-p19",
        "number": 8,
        "pages": [
          19,
          20
        ],
        "template": [
          "This ",
          {
            "rollId": "eti-3-p19-roll-1"
          },
          " is invaluable! The fabric is from ",
          {
            "rollId": "eti-3-p19-roll-2"
          },
          ". Wearing it grants you a ",
          {
            "rollId": "eti-3-p19-roll-3"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-3-p19-option-1",
            "text": "The item was made by a d4: 1. traitor / 2. child / 3. widow / 4. hired killer",
            "kind": "dice",
            "rollIds": [
              "eti-3-p19-bonus-3"
            ]
          },
          {
            "id": "eti-3-p19-option-2",
            "text": "Stronger when paired with matching d4: 1. blade / 2. wand / 3. belt / 4. satchel",
            "kind": "dice",
            "rollIds": [
              "eti-3-p19-bonus-4"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-3-p21",
        "number": 9,
        "pages": [
          21,
          22
        ],
        "template": [
          "That ",
          {
            "rollId": "eti-3-p21-roll-1"
          },
          " spooked us when it finally spoke up! Turns out it was just ",
          {
            "rollId": "eti-3-p21-roll-2"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-3-p21-option-1",
            "text": "The voice you hear is d4: 1. in code / 2. angry / 3. rhyming / 4. familiar",
            "kind": "dice",
            "rollIds": [
              "eti-3-p21-bonus-2"
            ]
          },
          {
            "id": "eti-3-p21-option-2",
            "text": "Roll another keepsake. The trapped voices are arguing with each other!",
            "kind": "encounter",
            "label": "Second keepsake"
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-3-p23",
        "number": 10,
        "pages": [
          23,
          24
        ],
        "template": [
          "Some people may give us weird looks, but every time this new ",
          {
            "rollId": "eti-3-p23-roll-1"
          },
          " decides to ",
          {
            "rollId": "eti-3-p23-roll-2"
          },
          " we know we’ll find ",
          {
            "rollId": "eti-3-p23-roll-3"
          },
          " nearby."
        ],
        "bonuses": [
          {
            "id": "eti-3-p23-option-1",
            "text": "The item was found in a d4: 1. museum / 2. grave / 3. well / 4. tavern",
            "kind": "dice",
            "rollIds": [
              "eti-3-p23-bonus-3"
            ]
          },
          {
            "id": "eti-3-p23-option-2",
            "text": "When it’s used it d4: 1. crumbles / 2. complains / 3. attracts bugs / 4. heals",
            "kind": "dice",
            "rollIds": [
              "eti-3-p23-bonus-4"
            ]
          }
        ],
        "example": null
      }
    ],
    "otherTableIds": [
      "eti-3-p2",
      "eti-3-p25"
    ]
  },
  {
    "id": "eti-4",
    "category": "Likely Suspects",
    "sourceStatus": "pdf-verified",
    "encounters": [
      {
        "tableId": "eti-4-p4",
        "number": 1,
        "pages": [
          4,
          5
        ],
        "template": [
          "The sheriff considers the ",
          {
            "rollId": "eti-4-p4-roll-1"
          },
          " a suspect since they were ",
          {
            "rollId": "eti-4-p4-roll-2"
          },
          ". Only we are aware of their ",
          {
            "rollId": "eti-4-p4-roll-3"
          },
          "…"
        ],
        "bonuses": [
          {
            "id": "eti-4-p4-option-1",
            "text": "They said they would d4: 1. pay us / 2. blame us / 3. disappear / 4. fight back",
            "kind": "dice",
            "rollIds": [
              "eti-4-p4-bonus-3"
            ]
          },
          {
            "id": "eti-4-p4-option-2",
            "text": "We need to d4: 1. hide them / 2. eliminate them / 3. turn them in / 4. join them",
            "kind": "dice",
            "rollIds": [
              "eti-4-p4-bonus-4"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-4-p6",
        "number": 2,
        "pages": [
          6,
          7
        ],
        "template": [
          "Everyone fears the brutish ",
          {
            "rollId": "eti-4-p6-roll-1"
          },
          " who ",
          {
            "rollId": "eti-4-p6-roll-2"
          },
          ". But their ",
          {
            "rollId": "eti-4-p6-roll-3"
          },
          " friend’s scarier when they ",
          {
            "rollId": "eti-4-p6-roll-4"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-4-p6-option-1",
            "text": "They both work for a d4: 1. guild / 2. temple / 3. cult / 4. warlord",
            "kind": "dice",
            "rollIds": [
              "eti-4-p6-bonus-4"
            ]
          },
          {
            "id": "eti-4-p6-option-2",
            "text": "They are both paid in d4: 1. tattoos / 2. gold bars / 3. ale / 4. info",
            "kind": "dice",
            "rollIds": [
              "eti-4-p6-bonus-5"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-4-p8",
        "number": 3,
        "pages": [
          8,
          9
        ],
        "template": [
          "Whatever you do, beware the ",
          {
            "rollId": "eti-4-p8-roll-1"
          },
          ". The ghost of a ",
          {
            "rollId": "eti-4-p8-roll-2"
          },
          " waits there, focused on their ",
          {
            "rollId": "eti-4-p8-roll-3"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-4-p8-option-1",
            "text": "It appears when it’s d4: 1. raining / 2. hungry / 3. quiet / 4. angry",
            "kind": "dice",
            "rollIds": [
              "eti-4-p8-bonus-3"
            ]
          },
          {
            "id": "eti-4-p8-option-2",
            "text": "It attracts d4: 1. secrets / 2. the doomed / 3. portals / 4. killers",
            "kind": "dice",
            "rollIds": [
              "eti-4-p8-bonus-4"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-4-p10",
        "number": 4,
        "pages": [
          10,
          11
        ],
        "template": [
          "The scam artist charmed the crowd when they ",
          {
            "rollId": "eti-4-p10-roll-1"
          },
          " in order to get their ",
          {
            "rollId": "eti-4-p10-roll-2"
          },
          ". Good thing someone noticed the ",
          {
            "rollId": "eti-4-p10-roll-3"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-4-p10-option-1",
            "text": "They travel by d4: 1. moonlight / 2. eagle / 3. another name / 4. hitchhiking",
            "kind": "dice",
            "rollIds": [
              "eti-4-p10-bonus-3"
            ]
          },
          {
            "id": "eti-4-p10-option-2",
            "text": "They’re in trouble with the d4: 1. gods / 2. next town over / 3. fae / 4. djinn",
            "kind": "dice",
            "rollIds": [
              "eti-4-p10-bonus-4"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-4-p12",
        "number": 5,
        "pages": [
          12,
          13
        ],
        "template": [
          "The town adored the hero when they ",
          {
            "rollId": "eti-4-p12-roll-1"
          },
          ". But the hero lost everything when they ",
          {
            "rollId": "eti-4-p12-roll-2"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-4-p12-option-1",
            "text": "The town’s d4: 1. bridge / 2. festival / 3. council / 4. export / is named after them.",
            "kind": "dice",
            "rollIds": [
              "eti-4-p12-bonus-2"
            ]
          },
          {
            "id": "eti-4-p12-option-2",
            "text": "They were secretly d4: 1. possessed / 2. spiteful / 3. pretending / 4. a trial",
            "kind": "dice",
            "rollIds": [
              "eti-4-p12-bonus-3"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-4-p15",
        "number": 6,
        "pages": [
          15,
          16
        ],
        "template": [
          "Nobody would have suspected the ",
          {
            "rollId": "eti-4-p15-roll-1"
          },
          " who runs this ",
          {
            "rollId": "eti-4-p15-roll-2"
          },
          " of using it as a front to ",
          {
            "rollId": "eti-4-p15-roll-3"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-4-p15-option-1",
            "text": "The shop’s frequented by d4: 1. nobles / 2. fairies / 3. bad luck / 4. weres",
            "kind": "dice",
            "rollIds": [
              "eti-4-p15-bonus-3"
            ]
          },
          {
            "id": "eti-4-p15-option-2",
            "text": "It’s because the owner was d4: 1. tricked / 2. dying / 3. once a god / 4. afraid",
            "kind": "dice",
            "rollIds": [
              "eti-4-p15-bonus-4"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-4-p17",
        "number": 7,
        "pages": [
          17,
          18
        ],
        "template": [
          "We shouldn’t trust them. But the ",
          {
            "rollId": "eti-4-p17-roll-1"
          },
          " is still fun to have around. Plus, their hunch about the ",
          {
            "rollId": "eti-4-p17-roll-2"
          },
          " turned out to be true!"
        ],
        "bonuses": [
          {
            "id": "eti-4-p17-option-1",
            "text": "They are always losing their d4: 1. shoes / 2. sleep / 3. copper / 4. books",
            "kind": "dice",
            "rollIds": [
              "eti-4-p17-bonus-2"
            ]
          },
          {
            "id": "eti-4-p17-option-2",
            "text": "Rumor is they are wanted for d4: 1. theft / 2. arson / 3. murder / 4. treason",
            "kind": "dice",
            "rollIds": [
              "eti-4-p17-bonus-3"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-4-p19",
        "number": 8,
        "pages": [
          19,
          20
        ],
        "template": [
          "The trainee has potential! But they might need a better mentor than ",
          {
            "rollId": "eti-4-p19-roll-1"
          },
          " can be. Especially since they taught them how to ",
          {
            "rollId": "eti-4-p19-roll-2"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-4-p19-option-1",
            "text": "The trainee is feeling d4: 1. guilt / 2. rage / 3. paranoid / 4. ambitious",
            "kind": "dice",
            "rollIds": [
              "eti-4-p19-bonus-2"
            ]
          },
          {
            "id": "eti-4-p19-option-2",
            "text": "Their relative works for a d4: 1. vampire / 2. warlord / 3. giant / 4. secret society",
            "kind": "dice",
            "rollIds": [
              "eti-4-p19-bonus-3"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-4-p21",
        "number": 9,
        "pages": [
          21,
          22
        ],
        "template": [
          "That family is very important! They can even ",
          {
            "rollId": "eti-4-p21-roll-1"
          },
          ". But rumor has it, that power cost them ",
          {
            "rollId": "eti-4-p21-roll-2"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-4-p21-option-1",
            "text": "They were once d4: 1. poor / 2. famous / 3. conjured / 4. tricked",
            "kind": "dice",
            "rollIds": [
              "eti-4-p21-bonus-2"
            ]
          },
          {
            "id": "eti-4-p21-option-2",
            "text": "Their ability came from a d4: 1. fae meal / 2. ocean god / 3. dream / 4. shop",
            "kind": "dice",
            "rollIds": [
              "eti-4-p21-bonus-3"
            ]
          }
        ],
        "example": null
      },
      {
        "tableId": "eti-4-p23",
        "number": 10,
        "pages": [
          23,
          24
        ],
        "template": [
          "Everyone in town always laughed at their ",
          {
            "rollId": "eti-4-p23-roll-1"
          },
          ". But the town stopped laughing when they ",
          {
            "rollId": "eti-4-p23-roll-2"
          },
          "."
        ],
        "bonuses": [
          {
            "id": "eti-4-p23-option-1",
            "text": "The town now felt d4: 1. grateful / 2. afraid / 3. angry / 4. envious",
            "kind": "dice",
            "rollIds": [
              "eti-4-p23-bonus-2"
            ]
          },
          {
            "id": "eti-4-p23-option-2",
            "text": "Then the whole town gained a PECULIAR TRAIT.",
            "kind": "repeat",
            "rollIds": [
              "eti-4-p23-roll-1"
            ]
          }
        ],
        "example": null
      }
    ],
    "otherTableIds": [
      "eti-4-p2",
      "eti-4-p25"
    ]
  }
];
