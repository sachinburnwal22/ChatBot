export function isStepRequired(s) {
  return !!s.required;
}

const yesNo = [
  { label: "Yes", value: "Yes" },
  { label: "No", value: "No" },
];
const categoryOptions = [
  { label: "SC", value: "SC" },
  { label: "ST", value: "ST" },
  { label: "OBC", value: "OBC" },
];
const boarderOptions = [
  { label: "Boarder", value: "Boarder" },
  { label: "Day Scholar", value: "Day Scholar" },
];

export function buildInitialSteps() {
  const steps = [];

  // 1. Selection Board
  steps.push(
    {
      id: "sel-board-no",
      section: "Selection Board",
      label: "Selection Board number?",
      path: "selection.selectionBoardNumber",
      type: "text",
      required: true,
    },
    {
      id: "sel-board-place",
      section: "Selection Board",
      label: "Selection Board place?",
      path: "selection.selectionBoardPlace",
      type: "text",
      required: true,
    },
    {
      id: "sel-batch",
      section: "Selection Board",
      label: "Batch No.?",
      path: "selection.batchNo",
      type: "text",
      required: true,
    },
    {
      id: "sel-chest",
      section: "Selection Board",
      label: "Chest No.?",
      path: "selection.chestNo",
      type: "text",
      required: true,
    },
    {
      id: "sel-upsc",
      section: "Selection Board",
      label: "UPSC/Other Roll No.?",
      path: "selection.upscOrOtherRollNo",
      type: "text",
      required: true,
    }
  );

  // 2. Name
  steps.push({
    id: "name",
    section: "Name",
    label: "Your name (in CAPITALS)?",
    path: "name",
    type: "text",
    required: true,
    placeholder: "E.g., JOHN DOE",
  });

  // 3. Father's Name
  steps.push({
    id: "father-name",
    section: "Father’s Name",
    label: "What is your father’s name?",
    path: "fatherName",
    type: "text",
    required: true,
  });

  // 4. Residences
  steps.push(
    // Maximum
    {
      id: "res-max-place",
      section: "Residences",
      label: "Place of maximum residence (Place)?",
      path: "residences.maximum.place",
      type: "text",
      required: true,
    },
    {
      id: "res-max-district",
      section: "Residences",
      label: "Place of maximum residence (District)?",
      path: "residences.maximum.district",
      type: "text",
      required: true,
    },
    {
      id: "res-max-state",
      section: "Residences",
      label: "Place of maximum residence (State)?",
      path: "residences.maximum.state",
      type: "text",
      required: true,
    },
    {
      id: "res-max-pop",
      section: "Residences",
      label: "Approximate population there?",
      path: "residences.maximum.population",
      type: "text",
    },

    // Present
    {
      id: "res-pres-place",
      section: "Residences",
      label: "Present residence (Place)?",
      path: "residences.present.place",
      type: "text",
      required: true,
    },
    {
      id: "res-pres-district",
      section: "Residences",
      label: "Present residence (District)?",
      path: "residences.present.district",
      type: "text",
      required: true,
    },
    {
      id: "res-pres-state",
      section: "Residences",
      label: "Present residence (State)?",
      path: "residences.present.state",
      type: "text",
      required: true,
    },
    {
      id: "res-pres-pop",
      section: "Residences",
      label: "Approximate population (present)?",
      path: "residences.present.population",
      type: "text",
    },

    // Permanent
    {
      id: "res-perm-place",
      section: "Residences",
      label: "Permanent residence (Place)?",
      path: "residences.permanent.place",
      type: "text",
      required: true,
    },
    {
      id: "res-perm-district",
      section: "Residences",
      label: "Permanent residence (District)?",
      path: "residences.permanent.district",
      type: "text",
      required: true,
    },
    {
      id: "res-perm-state",
      section: "Residences",
      label: "Permanent residence (State)?",
      path: "residences.permanent.state",
      type: "text",
      required: true,
    },
    {
      id: "res-perm-pop",
      section: "Residences",
      label: "Approximate population (permanent)?",
      path: "residences.permanent.population",
      type: "text",
    },
    {
      id: "res-perm-hq",
      section: "Residences",
      label: "Is it a District HQ? (Yes/No)",
      path: "residences.permanent.districtHQ",
      type: "select",
      options: yesNo,
    }
  );

  // 5. Details
  steps.push(
    {
      id: "det-state",
      section: "Details",
      label: "Your State?",
      path: "details.state",
      type: "text",
      required: true,
    },
    {
      id: "det-district",
      section: "Details",
      label: "Your District?",
      path: "details.district",
      type: "text",
      required: true,
    },
    {
      id: "det-religion",
      section: "Details",
      label: "Your religion?",
      path: "details.religion",
      type: "text",
      required: true,
    },
    {
      id: "det-category",
      section: "Details",
      label: "Category (SC/ST/OBC)?",
      path: "details.category",
      type: "select",
      options: categoryOptions,
      required: true,
    },
    {
      id: "det-mtongue",
      section: "Details",
      label: "Mother tongue?",
      path: "details.motherTongue",
      type: "text",
      required: true,
    },
    {
      id: "det-dob",
      section: "Details",
      label: "Date of Birth?",
      path: "details.dateOfBirth",
      type: "date",
      required: true,
    },
    {
      id: "det-upsc",
      section: "Details",
      label: "UPSC/Other Roll No. (confirm or edit)?",
      path: "details.upscOrOtherRollNo",
      type: "text",
      required: true,
    }
  );

  // 6. Parents status and family occupations/income
  steps.push(
    {
      id: "par-alive",
      section: "Parents’ Status",
      label: "Parents alive? (Yes/No)",
      path: "parents.parentsAlive",
      type: "select",
      options: yesNo,
      required: true,
    },
    {
      id: "par-age-mother",
      section: "Parents’ Status",
      label: "Your age at time of mother's death? (years)",
      path: "parents.ageAtMothersDeath",
      type: "number",
      when: (r) => r?.parents?.parentsAlive === "No",
    },
    {
      id: "par-age-father",
      section: "Parents’ Status",
      label: "Your age at time of father's death? (years)",
      path: "parents.ageAtFathersDeath",
      type: "number",
      when: (r) => r?.parents?.parentsAlive === "No",
    }
  );

  // Family table
  steps.push(
    {
      id: "fam-f-edu",
      section: "Occupations & Income",
      label: "Father: Education?",
      path: "parents.family.father.education",
      type: "text",
    },
    {
      id: "fam-f-occ",
      section: "Occupations & Income",
      label: "Father: Occupation?",
      path: "parents.family.father.occupation",
      type: "text",
    },
    {
      id: "fam-f-inc",
      section: "Occupations & Income",
      label: "Father: Income per month?",
      path: "parents.family.father.incomePerMonth",
      type: "text",
    },

    {
      id: "fam-m-edu",
      section: "Occupations & Income",
      label: "Mother: Education?",
      path: "parents.family.mother.education",
      type: "text",
    },
    {
      id: "fam-m-occ",
      section: "Occupations & Income",
      label: "Mother: Occupation?",
      path: "parents.family.mother.occupation",
      type: "text",
    },
    {
      id: "fam-m-inc",
      section: "Occupations & Income",
      label: "Mother: Income per month?",
      path: "parents.family.mother.incomePerMonth",
      type: "text",
    },

    {
      id: "fam-g-edu",
      section: "Occupations & Income",
      label: "Guardian: Education?",
      path: "parents.family.guardian.education",
      type: "text",
    },
    {
      id: "fam-g-occ",
      section: "Occupations & Income",
      label: "Guardian: Occupation?",
      path: "parents.family.guardian.occupation",
      type: "text",
    },
    {
      id: "fam-g-inc",
      section: "Occupations & Income",
      label: "Guardian: Income per month?",
      path: "parents.family.guardian.incomePerMonth",
      type: "text",
    },

    {
      id: "fam-e-edu",
      section: "Occupations & Income",
      label: "Elder brother/sister: Education?",
      path: "parents.family.elderSibling.education",
      type: "text",
    },
    {
      id: "fam-e-occ",
      section: "Occupations & Income",
      label: "Elder brother/sister: Occupation?",
      path: "parents.family.elderSibling.occupation",
      type: "text",
    },
    {
      id: "fam-e-inc",
      section: "Occupations & Income",
      label: "Elder brother/sister: Income per month?",
      path: "parents.family.elderSibling.incomePerMonth",
      type: "text",
    },

    {
      id: "fam-y1-edu",
      section: "Occupations & Income",
      label: "Younger brother/sister (1): Education?",
      path: "parents.family.youngerSiblings[0].education",
      type: "text",
    },
    {
      id: "fam-y1-occ",
      section: "Occupations & Income",
      label: "Younger brother/sister (1): Occupation?",
      path: "parents.family.youngerSiblings[0].occupation",
      type: "text",
    },
    {
      id: "fam-y1-inc",
      section: "Occupations & Income",
      label: "Younger brother/sister (1): Income per month?",
      path: "parents.family.youngerSiblings[0].incomePerMonth",
      type: "text",
    },

    {
      id: "fam-y2-edu",
      section: "Occupations & Income",
      label: "Younger brother/sister (2): Education?",
      path: "parents.family.youngerSiblings[1].education",
      type: "text",
    },
    {
      id: "fam-y2-occ",
      section: "Occupations & Income",
      label: "Younger brother/sister (2): Occupation?",
      path: "parents.family.youngerSiblings[1].occupation",
      type: "text",
    },
    {
      id: "fam-y2-inc",
      section: "Occupations & Income",
      label: "Younger brother/sister (2): Income per month?",
      path: "parents.family.youngerSiblings[1].incomePerMonth",
      type: "text",
    }
  );

  // 7. Educational record
  const eduBlocks = [
    { key: "matric", label: "Matric/Hr. Sec" },
    { key: "plusTwo", label: "10+2 / Equivalent" },
    { key: "graduation", label: "Graduation" },
    { key: "postGrad", label: "Post Graduation / Professional" },
  ];
  for (const e of eduBlocks) {
    const req = e.key !== "postGrad";
    steps.push(
      {
        id: `edu-${e.key}-inst`,
        section: "Educational Record",
        label: `${e.label}: Full name of institution?`,
        path: `education.${e.key}.institution`,
        type: "text",
        required: req,
      },
      {
        id: `edu-${e.key}-board`,
        section: "Educational Record",
        label: `${e.label}: Board/University?`,
        path: `education.${e.key}.boardUniversity`,
        type: "text",
        required: req,
      },
      {
        id: `edu-${e.key}-year`,
        section: "Educational Record",
        label: `${e.label}: Year?`,
        path: `education.${e.key}.year`,
        type: "text",
        required: req,
      },
      {
        id: `edu-${e.key}-div`,
        section: "Educational Record",
        label: `${e.label}: Division & Marks %?`,
        path: `education.${e.key}.divisionMarks`,
        type: "text",
        required: req,
      },
      {
        id: `edu-${e.key}-medium`,
        section: "Educational Record",
        label: `${e.label}: Medium of institution?`,
        path: `education.${e.key}.medium`,
        type: "text",
        required: req,
      },
      {
        id: `edu-${e.key}-boarder`,
        section: "Educational Record",
        label: `${e.label}: Boarder or Day Scholar?`,
        path: `education.${e.key}.boardingStatus`,
        type: "select",
        options: boarderOptions,
        required: req,
      },
      {
        id: `edu-${e.key}-ach`,
        section: "Educational Record",
        label: `${e.label}: Outstanding achievement (if any)?`,
        path: `education.${e.key}.achievement`,
        type: "text",
      }
    );
  }

  // 8. Physical stats
  steps.push(
    {
      id: "phys-age-y",
      section: "Physical Stats",
      label: "Age (years)?",
      path: "physical.ageYears",
      type: "number",
      required: true,
    },
    {
      id: "phys-age-m",
      section: "Physical Stats",
      label: "Age (months)?",
      path: "physical.ageMonths",
      type: "number",
      required: true,
    },
    {
      id: "phys-height",
      section: "Physical Stats",
      label: "Height (in metre)?",
      path: "physical.heightMetre",
      type: "number",
      required: true,
    },
    {
      id: "phys-weight",
      section: "Physical Stats",
      label: "Weight (in kilogram)?",
      path: "physical.weightKg",
      type: "number",
      required: true,
    }
  );

  // 9. Occupation
  steps.push(
    {
      id: "occ-present",
      section: "Occupation",
      label: "Present occupation (if any)?",
      path: "occupation.presentOccupation",
      type: "text",
    },
    {
      id: "occ-income",
      section: "Occupation",
      label: "Personal monthly income (if any)?",
      path: "occupation.personalMonthlyIncome",
      type: "text",
    }
  );

  // 10. NCC training
  steps.push(
    {
      id: "ncc-yn",
      section: "NCC Training",
      label: "N.C.C training? (Yes/No)",
      path: "ncc.training",
      type: "select",
      options: yesNo,
      required: true,
    },
    {
      id: "ncc-total",
      section: "NCC Training",
      label: "Total training (duration/details)?",
      path: "ncc.totalTraining",
      type: "text",
      when: (r) => r?.ncc?.training === "Yes",
    },
    {
      id: "ncc-wing",
      section: "NCC Training",
      label: "Wing?",
      path: "ncc.wing",
      type: "text",
      when: (r) => r?.ncc?.training === "Yes",
    },
    {
      id: "ncc-division",
      section: "NCC Training",
      label: "Division?",
      path: "ncc.division",
      type: "text",
      when: (r) => r?.ncc?.training === "Yes",
    },
    {
      id: "ncc-cert",
      section: "NCC Training",
      label: "Certificate obtained?",
      path: "ncc.certificateObtained",
      type: "text",
      when: (r) => r?.ncc?.training === "Yes",
    }
  );

  // 11. Games & Sports
  steps.push(
    {
      id: "sports-any",
      section: "Games & Sports",
      label: "Participated in games & sports? (Yes/No)",
      path: "sportsAny",
      type: "select",
      options: yesNo,
      required: true,
    },
    {
      id: "sports-1-game",
      section: "Games & Sports",
      label: "Game 1: Name of game?",
      path: "sports[0].game",
      type: "text",
      when: (r) => r?.sportsAny === "Yes",
    },
    {
      id: "sports-1-duration",
      section: "Games & Sports",
      label: "Game 1: Period of participation?",
      path: "sports[0].duration",
      type: "text",
      when: (r) => r?.sportsAny === "Yes",
    },
    {
      id: "sports-1-repr",
      section: "Games & Sports",
      label: "Game 1: Represented (school/college/university/other)?",
      path: "sports[0].represented",
      type: "text",
      when: (r) => r?.sportsAny === "Yes",
    },
    {
      id: "sports-1-ach",
      section: "Games & Sports",
      label: "Game 1: Outstanding achievement (if any)?",
      path: "sports[0].achievement",
      type: "text",
      when: (r) => r?.sportsAny === "Yes",
    },
    {
      id: "sports-add-more",
      section: "Games & Sports",
      label: "Add another games & sports entry? (Yes/No)",
      path: "sportsAddMore",
      type: "select",
      options: yesNo,
      when: (r) => r?.sportsAny === "Yes",
    }
  );

  // 11b. Hobbies / Interests
  steps.push({
    id: "hobbies",
    section: "Hobbies / Interests",
    label: "Hobbies / interests?",
    path: "hobbiesInterests",
    type: "textarea",
  });

  // 11c. Extra-curricular
  steps.push(
    {
      id: "xtra-any",
      section: "Extra-curricular",
      label: "Participated in extra-curricular activities? (Yes/No)",
      path: "xtraAny",
      type: "select",
      options: yesNo,
      required: true,
    },
    {
      id: "xtra-1-name",
      section: "Extra-curricular",
      label: "Activity 1: Name of the activity group?",
      path: "extracurricular[0].activityGroup",
      type: "text",
      when: (r) => r?.xtraAny === "Yes",
    },
    {
      id: "xtra-1-dur",
      section: "Extra-curricular",
      label: "Activity 1: Duration of participation?",
      path: "extracurricular[0].duration",
      type: "text",
      when: (r) => r?.xtraAny === "Yes",
    },
    {
      id: "xtra-1-ach",
      section: "Extra-curricular",
      label: "Activity 1: Outstanding achievement (if any)?",
      path: "extracurricular[0].achievement",
      type: "text",
      when: (r) => r?.xtraAny === "Yes",
    },
    {
      id: "xtra-add-more",
      section: "Extra-curricular",
      label: "Add another extra-curricular entry? (Yes/No)",
      path: "xtraAddMore",
      type: "select",
      options: yesNo,
      when: (r) => r?.xtraAny === "Yes",
    }
  );

  // 11d. Positions of responsibility
  steps.push({
    id: "positions",
    section: "Positions of Responsibility",
    label: "Positions of responsibility/offices held?",
    path: "positionsOfResponsibility",
    type: "textarea",
  });

  // 12. Commission
  steps.push(
    {
      id: "commission-nature",
      section: "Nature of Commission",
      label: "Nature of commission?",
      path: "commission.nature",
      type: "text",
      required: true,
    },
    {
      id: "commission-choice",
      section: "Choice of Service",
      label: "Choice of service?",
      path: "commission.serviceChoice",
      type: "text",
      required: true,
    }
  );

  // 13. Chances availed
  steps.push({
    id: "chances",
    section: "Chances Availed",
    label: "Number of chances availed (all three services)?",
    path: "chancesAvailed",
    type: "number",
    required: true,
  });

  // 14. Previous interviews
  steps.push(
    {
      id: "prevint-any",
      section: "Previous Interviews",
      label: "Any previous interviews at selection boards? (Yes/No)",
      path: "prevIntAny",
      type: "select",
      options: yesNo,
      required: true,
    },
    {
      id: "prevint-1-type",
      section: "Previous Interviews",
      label: "Interview 1: Type of entry?",
      path: "previousInterviews[0].typeOfEntry",
      type: "text",
      when: (r) => r?.prevIntAny === "Yes",
    },
    {
      id: "prevint-1-ssb",
      section: "Previous Interviews",
      label: "Interview 1: SSB no. and place?",
      path: "previousInterviews[0].ssbNoAndPlace",
      type: "text",
      when: (r) => r?.prevIntAny === "Yes",
    },
    {
      id: "prevint-1-date",
      section: "Previous Interviews",
      label: "Interview 1: Date?",
      path: "previousInterviews[0].date",
      type: "date",
      when: (r) => r?.prevIntAny === "Yes",
    },
    {
      id: "prevint-1-cb",
      section: "Previous Interviews",
      label: "Interview 1: Chest no. / Batch no.?",
      path: "previousInterviews[0].chestOrBatchNo",
      type: "text",
      when: (r) => r?.prevIntAny === "Yes",
    },
    {
      id: "prevint-1-res",
      section: "Previous Interviews",
      label: "Interview 1: Recommended or Not recommended?",
      path: "previousInterviews[0].result",
      type: "select",
      options: [
        { label: "Recommended", value: "Recommended" },
        { label: "Not recommended", value: "Not recommended" },
      ],
      when: (r) => r?.prevIntAny === "Yes",
    },
    {
      id: "prevint-add-more",
      section: "Previous Interviews",
      label: "Add another previous interview? (Yes/No)",
      path: "prevIntAddMore",
      type: "select",
      options: yesNo,
      when: (r) => r?.prevIntAny === "Yes",
    }
  );

  return steps;
}
