import { AppData } from "./types";

export const EXERCISE_DATA: AppData = {
  "app": "WriteSmart Kids",
  "level": "A1-B1",
  "exercises": [
    {
      "tense": "Present Simple",
      "type": "fill_in_blank",
      "difficulty": "easy",
      "instructions": "Fill in the blanks with the correct form of the verb.",
      "questions": [
        { "id": 1, "question": "She (go) ____ to school every day.", "answer": "goes" },
        { "id": 2, "question": "They (play) ____ football after school.", "answer": "play" },
        { "id": 3, "question": "My father (work) ____ in a hospital.", "answer": "works" },
        { "id": 4, "question": "I (like) ____ ice cream.", "answer": "like" },
        { "id": 5, "question": "He (watch) ____ TV in the evening.", "answer": "watches" }
      ]
    },
    {
      "tense": "Present Simple",
      "type": "multiple_choice",
      "difficulty": "medium",
      "instructions": "Choose the correct answer.",
      "questions": [
        { "id": 1, "question": "She ____ to school by bus.", "options": ["go", "goes", "going"], "answer": "goes" },
        { "id": 2, "question": "They ____ English on Monday.", "options": ["study", "studies", "studying"], "answer": "study" },
        { "id": 3, "question": "My brother ____ soccer.", "options": ["play", "plays", "playing"], "answer": "plays" }
      ]
    },
    {
      "tense": "Present Simple",
      "type": "rewrite",
      "difficulty": "hard",
      "instructions": "Rewrite the sentences as required.",
      "questions": [
        { "id": 1, "question": "She goes to school. (negative)", "answer": "She does not go to school." },
        { "id": 2, "question": "They play football. (question)", "answer": "Do they play football?" },
        { "id": 3, "question": "He likes apples. (negative)", "answer": "He does not like apples." }
      ]
    },
    {
      "tense": "Present Continuous",
      "type": "fill_in_blank",
      "difficulty": "easy",
      "instructions": "Fill in the blanks with the correct form of the verb.",
      "questions": [
        { "id": 1, "question": "She (read) ____ a book now.", "answer": "is reading" },
        { "id": 2, "question": "They (play) ____ in the park.", "answer": "are playing" },
        { "id": 3, "question": "I (do) ____ my homework.", "answer": "am doing" },
        { "id": 4, "question": "He (watch) ____ TV now.", "answer": "is watching" },
        { "id": 5, "question": "We (eat) ____ lunch.", "answer": "are eating" }
      ]
    },
    {
      "tense": "Present Continuous",
      "type": "multiple_choice",
      "difficulty": "medium",
      "instructions": "Choose the correct answer.",
      "questions": [
        { "id": 1, "question": "She ____ a book now.", "options": ["reads", "is reading", "read"], "answer": "is reading" },
        { "id": 2, "question": "They ____ football now.", "options": ["play", "are playing", "played"], "answer": "are playing" },
        { "id": 3, "question": "I ____ TV at the moment.", "options": ["watch", "am watching", "watched"], "answer": "am watching" }
      ]
    },
    {
      "tense": "Present Continuous",
      "type": "reorder",
      "difficulty": "hard",
      "instructions": "Reorder the words to make correct sentences.",
      "questions": [
        { "id": 1, "question": ["reading", "is", "she", "a book"], "answer": "She is reading a book." },
        { "id": 2, "question": ["playing", "are", "they", "football"], "answer": "They are playing football." },
        { "id": 3, "question": ["am", "I", "homework", "doing", "my"], "answer": "I am doing my homework." }
      ]
    },
    {
      "tense": "Past Simple",
      "type": "fill_in_blank",
      "difficulty": "easy",
      "instructions": "Fill in the blanks with the correct form of the verb.",
      "questions": [
        { "id": 1, "question": "I (go) ____ to school yesterday.", "answer": "went" },
        { "id": 2, "question": "She (eat) ____ an apple.", "answer": "ate" },
        { "id": 3, "question": "They (play) ____ football last Sunday.", "answer": "played" },
        { "id": 4, "question": "He (watch) ____ TV last night.", "answer": "watched" },
        { "id": 5, "question": "We (visit) ____ our grandparents.", "answer": "visited" }
      ]
    },
    {
      "tense": "Past Simple",
      "type": "multiple_choice",
      "difficulty": "medium",
      "instructions": "Choose the correct answer.",
      "questions": [
        { "id": 1, "question": "She ____ to school yesterday.", "options": ["go", "goes", "went"], "answer": "went" },
        { "id": 2, "question": "They ____ football last week.", "options": ["play", "played", "playing"], "answer": "played" },
        { "id": 3, "question": "He ____ TV last night.", "options": ["watch", "watched", "watching"], "answer": "watched" }
      ]
    },
    {
      "tense": "Past Simple",
      "type": "rewrite",
      "difficulty": "hard",
      "instructions": "Rewrite the sentences as required.",
      "questions": [
        { "id": 1, "question": "She went to school. (negative)", "answer": "She did not go to school." },
        { "id": 2, "question": "They played football. (question)", "answer": "Did they play football?" },
        { "id": 3, "question": "He watched TV. (negative)", "answer": "He did not watch TV." }
      ]
    },
    {
      "tense": "Mixed",
      "type": "fill_in_blank",
      "difficulty": "mixed",
      "instructions": "Fill in the blanks with the correct tense.",
      "questions": [
        { "id": 1, "question": "She (go) ____ to school every day.", "answer": "goes" },
        { "id": 2, "question": "They (play) ____ football now.", "answer": "are playing" },
        { "id": 3, "question": "I (visit) ____ my grandma yesterday.", "answer": "visited" },
        { "id": 4, "question": "He (watch) ____ TV at the moment.", "answer": "is watching" },
        { "id": 5, "question": "We (eat) ____ dinner last night.", "answer": "ate" },
        { "id": 6, "question": "My brother (study) ____ English every day.", "answer": "studies" }
      ]
    },
    {
      "tense": "Speaking Practice",
      "type": "speaking",
      "difficulty": "medium",
      "instructions": "Read the sentence out loud clearly.",
      "questions": [
        { "id": 1, "question": "I love playing football with my friends at the park.", "answer": "I love playing football with my friends at the park." },
        { "id": 2, "question": "My favorite subject at school is English because it is fun.", "answer": "My favorite subject at school is English because it is fun." },
        { "id": 3, "question": "Yesterday, I went to the zoo and saw a big elephant.", "answer": "Yesterday, I went to the zoo and saw a big elephant." }
      ]
    }
  ]
};
