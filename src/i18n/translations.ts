import type {
  AbsenceReason,
  EmployeeAvailability,
  Language,
  NavSection,
  ShiftStatus,
} from '../types/operations';

export interface Translations {
  appName: string;
  supervisorRole: string;
  supervisorName: string;
  nav: Record<NavSection, string>;
  navGroup: {
    operations: string;
    directory: string;
    attention: string;
  };
  common: {
    search: string;
    filter: string;
    all: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    create: string;
    close: string;
    confirm: string;
    details: string;
    actions: string;
    status: string;
    date: string;
    time: string;
    customer: string;
    location: string;
    employee: string;
    unassigned: string;
    notes: string;
    today: string;
    tomorrow: string;
    yesterday: string;
    resetDemoData: string;
    resetDemoTitle: string;
    resetDemoConfirm: string;
    resetDemoAction: string;
    noResults: string;
    clearFilters: string;
    loading: string;
    phone: string;
    email: string;
    skills: string;
    workHours: string;
    instructions: string;
    requiredSkill: string;
    notifications: string;
    noOpenExceptions: string;
    openExceptionsCount: (n: number) => string;
    viewAll: string;
    assign: string;
    reassign: string;
    markCompleted: string;
    originalEmployee: string;
    previousDay: string;
    nextDay: string;
    mainNav: string;
    openMenu: string;
    closeNotification: string;
  };
  availability: Record<EmployeeAvailability, string>;
  shiftStatus: Record<ShiftStatus, string>;
  absenceReason: Record<AbsenceReason, string>;
  skillLabels: Record<string, string>;
  dashboard: {
    title: string;
    subtitle: string;
    dailyShifts: string;
    inProgressJobs: string;
    completedJobs: string;
    openExceptions: string;
    todayAssignmentsTitle: string;
    staffSituationTitle: string;
    workingToday: string;
    availableEmployees: string;
    absentEmployees: string;
    unassignedJobs: string;
    exceptionsPanelTitle: string;
    resolveInExceptions: string;
    quickMarkAbsence: string;
    noShiftsToday: string;
    allClearTitle: string;
    allClearSubtitle: string;
    absenceAlertLabel: string;
    unassignedShiftLabel: string;
    unassignedCount: (n: number) => string;
    availabilityTitle: string;
    coverageLabel: string;
  };
  employees: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allStatuses: string;
    assignedShiftsCount: string;
    editEmployee: string;
    markAbsent: string;
    restoreAvailable: string;
    employeeDetails: string;
    scheduledShifts: string;
    noAssignedShifts: string;
    absenceInfo: string;
    nameLabel: string;
    roleLabel: string;
    phoneLabel: string;
    workStartLabel: string;
    workEndLabel: string;
    skillsLabel: string;
    availabilityLabel: string;
    restoreConfirmTitle: string;
    restoreConfirmMessage: (name: string) => string;
  };
  customers: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    address: string;
    contactPerson: string;
    frequency: string;
    serviceType: string;
    customerDetails: string;
    scheduledAssignments: string;
    noAssignments: string;
    editCustomer: string;
  };
  shifts: {
    title: string;
    subtitle: string;
    newShift: string;
    editShift: string;
    deleteShiftTitle: string;
    deleteShiftConfirm: string;
    selectCustomer: string;
    selectSkill: string;
    selectEmployee: string;
    leaveUnassigned: string;
    taskName: string;
    taskNamePlaceholder: string;
    startTime: string;
    endTime: string;
    datePlaceholder: string;
    timePlaceholder: string;
    invalidDate: string;
    invalidTime: string;
    changeStatus: string;
    noShiftsForDate: string;
    createFirstShift: string;
    filterByStatus: string;
    unassignedWarning: string;
    instructionsPlaceholder: string;
  };
  tasks: {
    title: string;
    subtitle: string;
    newTask: string;
    editTask: string;
    searchPlaceholder: string;
    taskTitle: string;
    completeTask: string;
    noTasksFound: string;
    allDates: string;
    todayOnly: string;
  };
  exceptions: {
    title: string;
    subtitle: string;
    registerAbsenceTitle: string;
    registerAbsenceDesc: string;
    selectEmployee: string;
    absenceDate: string;
    reason: string;
    description: string;
    descriptionPlaceholder: string;
    submitAbsence: string;
    affectedShiftsTitle: string;
    noAffectedShifts: string;
    unassignedQueueTitle: string;
    unassignedQueueSubtitle: string;
    noUnassignedQueue: string;
    replacementCandidatesTitle: string;
    evaluatingFor: string;
    suitableBadge: string;
    unsuitableBadge: string;
    existingShiftsToday: string;
    noOtherShiftsToday: string;
    confirmReplacement: string;
    chooseShiftsTitle: string;
    chooseShiftsBody: (name: string) => string;
    chooseShiftsConfirm: string;
    noReplacementWarningTitle: string;
    noReplacementWarningBody: string;
    manualReviewTitle: string;
    manualReviewToggle: string;
    forceAssignNote: string;
    activeAbsencesTitle: string;
    noActiveAbsences: string;
    restoreEmployee: string;
    absentOnDate: string;
    selectShiftPrompt: string;
    now: string;
    stepWord: string;
    currentStepLabel: (step: number, label: string) => string;
    absenceAlreadyTitle: (name: string) => string;
    absenceAlreadyBody: string;
    registerAnotherAbsence: string;
    manualReviewHint: string;
    showPerson: string;
    steps: {
      absence: string;
      shifts: string;
      candidates: string;
      confirm: string;
    };
    stepHint: {
      absence: string;
      shifts: string;
      candidates: string;
      confirm: string;
    };
    assignmentDoneTitle: string;
    assignmentDoneBody: (employee: string, customer: string) => string;
    assignmentDoneMany: (employee: string, count: number) => string;
    preferredCandidate: string;
    conflictsHeading: string;
  };
  validation: {
    invalidTimeRange: string;
    missingTaskName: string;
    missingCustomer: string;
    employeeNotFound: string;
    employeeAbsent: (name: string) => string;
    employeeOffDuty: (name: string) => string;
    outsideWorkHours: (name: string, start: string, end: string) => string;
    overlappingShift: (name: string, conflictTime: string, customerName: string) => string;
  };
  toasts: {
    employeeMarkedAbsent: (name: string, affectedCount: number) => string;
    employeeRestored: (name: string) => string;
    shiftReassigned: (employeeName: string, count: number) => string;
    shiftOverlapError: string;
    noSuitableReplacement: string;
    shiftSaved: string;
    shiftDeleted: string;
    taskSaved: string;
    taskCompleted: string;
    employeeSaved: string;
    customerSaved: string;
    demoDataRestored: string;
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    appName: 'Kotova Operations',
    supervisorRole: 'Supervisor',
    supervisorName: 'Supervisor',
    nav: {
      overview: 'Overview',
      shifts: 'Shifts',
      employees: 'Employees',
      customers: 'Customers',
      tasks: 'Tasks',
      exceptions: 'Exceptions',
    },
    navGroup: {
      operations: 'Operations',
      directory: 'Records',
      attention: 'Attention',
    },
    common: {
      search: 'Search',
      filter: 'Filter',
      all: 'All',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      create: 'Create',
      close: 'Close',
      confirm: 'Confirm',
      details: 'Details',
      actions: 'Actions',
      status: 'Status',
      date: 'Date',
      time: 'Time',
      customer: 'Customer',
      location: 'Location',
      employee: 'Employee',
      unassigned: 'Unassigned',
      notes: 'Notes',
      today: 'Today',
      tomorrow: 'Tomorrow',
      yesterday: 'Yesterday',
      resetDemoData: 'Reset Demo Data',
      resetDemoTitle: 'Restore Initial Demo Data',
      resetDemoConfirm:
        'This will erase all your current shift changes, absences, and edits and restore the original demo scenario. Do you want to continue?',
      resetDemoAction: 'Restore Demo Data',
      noResults: 'No matching records found.',
      clearFilters: 'Clear filters',
      loading: 'Loading...',
      phone: 'Phone',
      email: 'Email',
      skills: 'Qualifications',
      workHours: 'Working hours',
      instructions: 'Instructions',
      requiredSkill: 'Required qualification',
      notifications: 'Operational alerts',
      noOpenExceptions: 'No open operational exceptions',
      openExceptionsCount: (n) => `${n} open exception${n === 1 ? '' : 's'}`,
      viewAll: 'View all',
      assign: 'Assign',
      reassign: 'Reassign',
      markCompleted: 'Mark completed',
      originalEmployee: 'Original assignee',
      previousDay: 'Previous day',
      nextDay: 'Next day',
      mainNav: 'Main navigation',
      openMenu: 'Open navigation menu',
      closeNotification: 'Close notification',
    },
    availability: {
      available: 'Available',
      on_shift: 'On shift',
      absent: 'Absent',
      off_duty: 'Off duty',
    },
    shiftStatus: {
      planned: 'Scheduled',
      in_progress: 'In progress',
      completed: 'Completed',
      unassigned: 'Unassigned',
    },
    absenceReason: {
      sick_leave: 'Sick leave',
      family_leave: 'Family leave',
      unexpected_absence: 'Unexpected absence',
      other: 'Other reason',
    },
    skillLabels: {
      'Office Cleaning': 'Office Cleaning',
      'Sanitary Facilities': 'Sanitary Facilities',
      'Floor Care': 'Floor Care',
      'Common Areas': 'Common Areas',
      'Medical Hygiene': 'Medical Hygiene',
      'Window & Glass': 'Window & Glass',
      'Weekly Deep Cleaning': 'Weekly Deep Cleaning',
    },
    dashboard: {
      title: 'Operations Overview',
      subtitle: 'Real-time summary of today’s cleaning shifts, workforce availability, and open exceptions.',
      dailyShifts: 'Today’s Shifts',
      inProgressJobs: 'Jobs In Progress',
      completedJobs: 'Completed Jobs',
      openExceptions: 'Open Exceptions',
      todayAssignmentsTitle: 'Today’s Cleaning Shifts',
      staffSituationTitle: 'Workforce Status',
      workingToday: 'Employees scheduled today',
      availableEmployees: 'Available employees',
      absentEmployees: 'Absent employees',
      unassignedJobs: 'Unassigned jobs',
      exceptionsPanelTitle: 'Open Exceptions',
      resolveInExceptions: 'Handle exceptions',
      quickMarkAbsence: 'Report Absence',
      noShiftsToday: 'No cleaning shifts scheduled for today.',
      allClearTitle: 'All shifts are covered',
      allClearSubtitle: 'No unassigned shifts require immediate action.',
      absenceAlertLabel: 'Reported absence',
      unassignedShiftLabel: 'Unassigned shift',
      unassignedCount: (n) => (n === 1 ? '1 unassigned' : `${n} unassigned`),
      availabilityTitle: 'Employee availability',
      coverageLabel: 'Completed today',
    },
    employees: {
      title: 'Employees',
      subtitle: 'Manage cleaning staff availability, qualifications, working hours, and absences.',
      searchPlaceholder: 'Search employees by name or skill...',
      allStatuses: 'All statuses',
      assignedShiftsCount: 'Assigned shifts',
      editEmployee: 'Edit employee',
      markAbsent: 'Mark absent',
      restoreAvailable: 'Restore available',
      employeeDetails: 'Employee profile',
      scheduledShifts: 'Scheduled shifts',
      noAssignedShifts: 'No shifts currently assigned.',
      absenceInfo: 'Recorded absences',
      nameLabel: 'Full name',
      roleLabel: 'Role',
      phoneLabel: 'Phone number',
      workStartLabel: 'Shift start',
      workEndLabel: 'Shift end',
      skillsLabel: 'Qualifications (comma-separated)',
      availabilityLabel: 'Availability status',
      restoreConfirmTitle: 'Restore Employee Availability',
      restoreConfirmMessage: (name) =>
        `Restore ${name} to Available status and clear today’s active absence flag?`,
    },
    customers: {
      title: 'Customers',
      subtitle: 'Directory of cleaning contracts, site addresses, contacts, and assigned shifts.',
      searchPlaceholder: 'Search customers by name, location, or address...',
      address: 'Address',
      contactPerson: 'Contact person',
      frequency: 'Cleaning frequency',
      serviceType: 'Service type',
      customerDetails: 'Customer details',
      scheduledAssignments: 'Scheduled cleaning assignments',
      noAssignments: 'No cleaning shifts scheduled for this customer.',
      editCustomer: 'Edit customer',
    },
    shifts: {
      title: 'Cleaning Shifts',
      subtitle: 'Schedule daily shifts, assign employees, and enforce conflict and availability rules.',
      newShift: 'New Shift',
      editShift: 'Edit Shift',
      deleteShiftTitle: 'Delete Cleaning Shift',
      deleteShiftConfirm: 'Are you sure you want to permanently delete this cleaning shift?',
      selectCustomer: 'Select customer',
      selectSkill: 'Select skill',
      selectEmployee: 'Assign employee',
      leaveUnassigned: 'Leave unassigned',
      taskName: 'Cleaning task',
      taskNamePlaceholder: 'e.g. Lobby and sanitary cleaning',
      startTime: 'Start time',
      endTime: 'End time',
      datePlaceholder: 'dd/mm/yyyy',
      timePlaceholder: '--.--',
      invalidDate: 'Enter the date as dd/mm/yyyy.',
      invalidTime: 'Enter the time as hh:mm.',
      changeStatus: 'Change status',
      noShiftsForDate: 'No cleaning shifts scheduled for this date.',
      createFirstShift: 'Create Shift',
      filterByStatus: 'Status filter',
      unassignedWarning: 'Requires assignment',
      instructionsPlaceholder: 'Instructions for this shift',
    },
    tasks: {
      title: 'Cleaning Tasks',
      subtitle: 'Track cleaning job instructions, assignments, and live completion progress.',
      newTask: 'New Task',
      editTask: 'Edit Task',
      searchPlaceholder: 'Search tasks by name, customer, or location...',
      taskTitle: 'Task name',
      completeTask: 'Complete',
      noTasksFound: 'No cleaning tasks match the current filters.',
      allDates: 'All dates',
      todayOnly: 'Today only',
    },
    exceptions: {
      title: 'Exceptions & Absence Replacement',
      subtitle: 'Register unexpected absences, identify affected shifts, and assign verified replacements.',
      registerAbsenceTitle: 'Step 1: Register Employee Absence',
      registerAbsenceDesc:
        'Select an employee who called in absent. Upcoming shifts on that date will automatically move to Unassigned without losing history.',
      selectEmployee: 'Employee',
      absenceDate: 'Absence date',
      reason: 'Absence reason',
      description: 'Additional details (optional)',
      descriptionPlaceholder: 'e.g., Called in sick at 07:15, unavailable for morning and afternoon shifts.',
      submitAbsence: 'Mark Employee Absent & Find Affected Shifts',
      affectedShiftsTitle: 'Step 2: Affected Shifts & Unassigned Queue',
      noAffectedShifts: 'No unassigned shifts require coverage.',
      unassignedQueueTitle: 'Shifts Requiring Coverage',
      unassignedQueueSubtitle: 'Select any unassigned shift below to evaluate replacement candidates.',
      noUnassignedQueue: 'All shifts are currently assigned.',
      replacementCandidatesTitle: 'Step 3: Replacement Candidates',
      evaluatingFor: 'Evaluating replacements for',
      suitableBadge: 'Suitable',
      unsuitableBadge: 'Not suitable',
      existingShiftsToday: 'Shifts on this date',
      noOtherShiftsToday: 'No other shifts scheduled on this date',
      confirmReplacement: 'Assign Replacement',
      chooseShiftsTitle: 'Choose the shifts',
      chooseShiftsBody: (name) =>
        `${name} can cover more than one open shift. Choose which shifts to assign. More than one can be selected.`,
      chooseShiftsConfirm: 'Assign selected',
      noReplacementWarningTitle: 'No suitable automatic replacement found',
      noReplacementWarningBody:
        'None of the remaining employees meet all availability, working hours, conflict, and qualification rules for this shift. Review the reasons below or inspect staff manually.',
      manualReviewTitle: 'Manual Staff Review',
      manualReviewToggle: 'Review all employees manually',
      forceAssignNote: 'Shows every employee regardless of working hours or specialty qualification.',
      activeAbsencesTitle: 'Recorded Absences',
      noActiveAbsences: 'No absences recorded.',
      restoreEmployee: 'Restore available',
      absentOnDate: 'Absent on',
      selectShiftPrompt: 'Select an unassigned shift above to inspect suitable replacement candidates.',
      now: 'Now',
      stepWord: 'Step',
      currentStepLabel: (step, label) => `Now on step ${step}: ${label}`,
      absenceAlreadyTitle: (name) => `${name} is already recorded as absent`,
      absenceAlreadyBody:
        'This shift does not need another absence entry. Choose a replacement on the left.',
      registerAnotherAbsence: 'Register another absence',
      manualReviewHint: 'Each name is a button. Press a person to open reasons, conflicts, and other shifts.',
      showPerson: 'Open',
      steps: {
        absence: 'Absence',
        shifts: 'Shifts',
        candidates: 'Candidates',
        confirm: 'Confirm',
      },
      stepHint: {
        absence: 'Record who is away so their shifts open for a replacement.',
        shifts: 'Choose the unassigned shift that needs cover.',
        candidates: 'Pick a replacement. In the manual review, press a name to open the details.',
        confirm: 'The replacement is confirmed and the shift is back on the plan.',
      },
      assignmentDoneTitle: 'Replacement confirmed',
      assignmentDoneBody: (employee, customer) =>
        `${employee} is now assigned to ${customer}. The shift returns to the schedule as planned.`,
      assignmentDoneMany: (employee, count) =>
        `${employee} is now assigned to ${count} shifts. They return to the schedule as planned.`,
      preferredCandidate: 'Preferred',
      conflictsHeading: 'Scheduling conflicts',
    },
    validation: {
      invalidTimeRange: 'End time must be later than start time.',
      missingTaskName: 'Please enter a cleaning task name.',
      missingCustomer: 'Please select a customer.',
      employeeNotFound: 'Selected employee could not be found.',
      employeeAbsent: (name) => `${name} is marked absent on this date and cannot receive assignments.`,
      employeeOffDuty: (name) => `${name} is currently off duty and unavailable for assignment.`,
      outsideWorkHours: (name, start, end) =>
        `Shift falls outside ${name}’s normal working hours (${start}–${end}).`,
      overlappingShift: (name, conflictTime, customerName) =>
        `Scheduling conflict: ${name} already has an overlapping shift (${conflictTime} at ${customerName}).`,
    },
    toasts: {
      employeeMarkedAbsent: (name, affectedCount) =>
        affectedCount > 0
          ? `${name} marked absent. ${affectedCount} shift(s) moved to unassigned.`
          : `${name} marked absent.`,
      employeeRestored: (name) => `${name} restored to Available status.`,
      shiftReassigned: (employeeName, count) =>
        count > 1
          ? `${count} shifts reassigned to ${employeeName}.`
          : `Shift successfully reassigned to ${employeeName}.`,
      shiftOverlapError: 'Shift contains a scheduling conflict.',
      noSuitableReplacement: 'No suitable replacement employee was found for this shift.',
      shiftSaved: 'Cleaning shift saved successfully.',
      shiftDeleted: 'Cleaning shift deleted.',
      taskSaved: 'Cleaning task saved successfully.',
      taskCompleted: 'Cleaning task marked as completed.',
      employeeSaved: 'Employee information updated.',
      customerSaved: 'Customer information updated.',
      demoDataRestored: 'Initial demo data has been restored.',
    },
  },
  fi: {
    appName: 'Kotova Toiminnanohjaus',
    supervisorRole: 'Esihenkilö',
    supervisorName: 'Esihenkilö',
    nav: {
      overview: 'Yleiskatsaus',
      shifts: 'Työvuorot',
      employees: 'Työntekijät',
      customers: 'Asiakkaat',
      tasks: 'Tehtävät',
      exceptions: 'Poikkeamat',
    },
    navGroup: {
      operations: 'Työnjohto',
      directory: 'Rekisterit',
      attention: 'Huomio',
    },
    common: {
      search: 'Haku',
      filter: 'Suodata',
      all: 'Kaikki',
      save: 'Tallenna',
      cancel: 'Peruuta',
      delete: 'Poista',
      edit: 'Muokkaa',
      create: 'Luo',
      close: 'Sulje',
      confirm: 'Vahvista',
      details: 'Tiedot',
      actions: 'Toiminnot',
      status: 'Tila',
      date: 'Päivämäärä',
      time: 'Aika',
      customer: 'Asiakas',
      location: 'Kohde',
      employee: 'Työntekijä',
      unassigned: 'Tuuraaja puuttuu',
      notes: 'Lisätiedot',
      today: 'Tänään',
      tomorrow: 'Huomenna',
      yesterday: 'Eilen',
      resetDemoData: 'Palauta demotiedot',
      resetDemoTitle: 'Palauta alkuperäiset demotiedot',
      resetDemoConfirm:
        'Tämä poistaa tekemäsi muutokset työvuoroihin, poissaoloihin ja tietoihin sekä palauttaa alkuperäisen demotilanteen. Haluatko jatkaa?',
      resetDemoAction: 'Palauta demotiedot',
      noResults: 'Hakuehdoilla ei löytynyt tietoja.',
      clearFilters: 'Tyhjennä suodattimet',
      loading: 'Ladataan...',
      phone: 'Puhelin',
      email: 'Sähköposti',
      skills: 'Pätevyydet',
      workHours: 'Työaika',
      instructions: 'Työohjeet',
      requiredSkill: 'Vaadittu pätevyys',
      notifications: 'Toiminnalliset ilmoitukset',
      noOpenExceptions: 'Ei avoimia poikkeamia',
      openExceptionsCount: (n) => `${n} avoin${n === 1 ? ' poikkeama' : 'ta poikkeamaa'}`,
      viewAll: 'Näytä kaikki',
      assign: 'Kohdista',
      reassign: 'Vaihda tekijä',
      markCompleted: 'Merkitse valmiiksi',
      originalEmployee: 'Alkuperäinen tekijä',
      previousDay: 'Edellinen päivä',
      nextDay: 'Seuraava päivä',
      mainNav: 'Päänavigaatio',
      openMenu: 'Avaa valikko',
      closeNotification: 'Sulje ilmoitus',
    },
    availability: {
      available: 'Käytettävissä',
      on_shift: 'Työvuorossa',
      absent: 'Poissa',
      off_duty: 'Vapaalla',
    },
    shiftStatus: {
      planned: 'Suunniteltu',
      in_progress: 'Käynnissä',
      completed: 'Valmis',
      unassigned: 'Tuuraaja puuttuu',
    },
    absenceReason: {
      sick_leave: 'Sairauspoissaolo',
      family_leave: 'Perhevapaa',
      unexpected_absence: 'Äkillinen poissaolo',
      other: 'Muu syy',
    },
    skillLabels: {
      'Office Cleaning': 'Toimistosiivous',
      'Sanitary Facilities': 'Saniteettitilat',
      'Floor Care': 'Lattioiden hoito',
      'Common Areas': 'Yleiset tilat',
      'Medical Hygiene': 'Terveydenhuollon hygienia',
      'Window & Glass': 'Ikkuna- ja lasipinnat',
      'Weekly Deep Cleaning': 'Viikkosiivous',
    },
    dashboard: {
      title: 'Päivän toiminnan yleiskatsaus',
      subtitle: 'Ajantasainen tilannekuva päivän siivousvuoroista, henkilöstöstä ja avoimista poikkeamista.',
      dailyShifts: 'Päivän työvuorot',
      inProgressJobs: 'Käynnissä olevat työt',
      completedJobs: 'Valmiit työt',
      openExceptions: 'Avoimet poikkeamat',
      todayAssignmentsTitle: 'Päivän työvuorot',
      staffSituationTitle: 'Henkilöstön tilanne',
      workingToday: 'Työvuorossa tänään',
      availableEmployees: 'Käytettävissä olevat',
      absentEmployees: 'Poissaolevat',
      unassignedJobs: 'Tuuraaja puuttuu',
      exceptionsPanelTitle: 'Poikkeamat',
      resolveInExceptions: 'Käsittele poikkeamia',
      quickMarkAbsence: 'Ilmoita poissaolo',
      noShiftsToday: 'Tälle päivälle ei ole merkitty työvuoroja.',
      allClearTitle: 'Kaikki työvuorot on katettu',
      allClearSubtitle: 'Yhdeltäkään työvuorolta ei puutu tuuraajaa.',
      absenceAlertLabel: 'Poissaoloilmoitus',
      unassignedShiftLabel: 'Tuuraaja puuttuu',
      unassignedCount: (n) =>
        n === 1 ? 'Tuuraaja puuttuu 1 vuorolta' : `Tuuraaja puuttuu ${n} vuorolta`,
      availabilityTitle: 'Henkilöstön käytettävyys',
      coverageLabel: 'Valmiina tänään',
    },
    employees: {
      title: 'Työntekijät',
      subtitle: 'Hallitse siivoushenkilöstön käytettävyyttä, pätevyyksiä, työaikoja ja poissaoloja.',
      searchPlaceholder: 'Hae työntekijää nimellä tai pätevyydellä...',
      allStatuses: 'Kaikki tilat',
      assignedShiftsCount: 'Työvuoroja',
      editEmployee: 'Muokkaa tietoja',
      markAbsent: 'Merkitse poissaolevaksi',
      restoreAvailable: 'Palauta käytettäväksi',
      employeeDetails: 'Työntekijän tiedot',
      scheduledShifts: 'Kohdistetut työvuorot',
      noAssignedShifts: 'Ei kohdistettuja työvuoroja.',
      absenceInfo: 'Poissaolotiedot',
      nameLabel: 'Koko nimi',
      roleLabel: 'Tehtävänimike',
      phoneLabel: 'Puhelinnumero',
      workStartLabel: 'Työajan alku',
      workEndLabel: 'Työajan loppu',
      skillsLabel: 'Pätevyydet (pilkulla erotettuna)',
      availabilityLabel: 'Käytettävyystila',
      restoreConfirmTitle: 'Palauta työntekijä käytettäväksi',
      restoreConfirmMessage: (name) =>
        `Palautetaanko ${name} tilaan Käytettävissä ja päätetäänkö tämän päivän aktiivinen poissaolo?`,
    },
    customers: {
      title: 'Asiakkaat',
      subtitle: 'Asiakaskohteet, osoitteet, yhteyshenkilöt ja kohteisiin liittyvät työvuorot.',
      searchPlaceholder: 'Hae asiakasta nimellä, kohteella tai osoitteella...',
      address: 'Osoite',
      contactPerson: 'Yhteyshenkilö',
      frequency: 'Siivoustiheys',
      serviceType: 'Siivouspalvelun tyyppi',
      customerDetails: 'Asiakkaan tiedot',
      scheduledAssignments: 'Kohteen siivousvuorot',
      noAssignments: 'Tälle asiakkaalle ei ole ajastettuja työvuoroja.',
      editCustomer: 'Muokkaa asiakasta',
    },
    shifts: {
      title: 'Työvuorot',
      subtitle: 'Hallitse päivän työvuoroja, kohdista työntekijöitä ja ehkäise päällekkäisyydet.',
      newShift: 'Uusi työvuoro',
      editShift: 'Muokkaa työvuoroa',
      deleteShiftTitle: 'Poista työvuoro',
      deleteShiftConfirm: 'Haluatko varmasti poistaa tämän työvuoron pysyvästi?',
      selectCustomer: 'Valitse asiakas',
      selectSkill: 'Valitse pätevyys',
      selectEmployee: 'Kohdista työntekijä',
      leaveUnassigned: 'Tuuraaja puuttuu',
      taskName: 'Siivoustehtävä',
      taskNamePlaceholder: 'Esim. aulatilojen ja saniteettitilojen siivous',
      startTime: 'Alkamisaika',
      endTime: 'Päättymisaika',
      datePlaceholder: 'pp.kk.vvvv',
      timePlaceholder: '--.--',
      invalidDate: 'Kirjoita päivämäärä muodossa pp.kk.vvvv.',
      invalidTime: 'Kirjoita kellonaika muodossa tt.mm.',
      changeStatus: 'Vaihda tila',
      noShiftsForDate: 'Valitulle päivälle ei ole työvuoroja.',
      createFirstShift: 'Luo työvuoro',
      filterByStatus: 'Tilan suodatus',
      unassignedWarning: 'Vaatii tekijän',
      instructionsPlaceholder: 'Työohjeet tälle vuorolle',
    },
    tasks: {
      title: 'Tehtävät',
      subtitle: 'Seuraa siivoustöiden työohjeita, tekijöitä ja töiden edistymistä.',
      newTask: 'Uusi tehtävä',
      editTask: 'Muokkaa tehtävää',
      searchPlaceholder: 'Hae tehtävää nimellä, asiakkaalla tai kohteella...',
      taskTitle: 'Tehtävän nimi',
      completeTask: 'Valmis',
      noTasksFound: 'Suodattimilla ei löytynyt tehtäviä.',
      allDates: 'Kaikki päivät',
      todayOnly: 'Vain tänään',
    },
    exceptions: {
      title: 'Poikkeamat ja tuuraajat',
      subtitle: 'Kirjaa äkilliset poissaolot, tunnista vaikutuksen alaiset vuorot ja kohdista korvaava työntekijä.',
      registerAbsenceTitle: 'Vaihe 1: Kirjaa poissaolo',
      registerAbsenceDesc:
        'Valitse poissaolevaksi ilmoittautunut työntekijä. Kyseisen päivän tulevat työvuorot merkitään tilaan Tuuraaja puuttuu. Alkuperäinen tieto säilyy.',
      selectEmployee: 'Työntekijä',
      absenceDate: 'Poissaolopäivä',
      reason: 'Poissaolon syy',
      description: 'Lisätieto (valinnainen)',
      descriptionPlaceholder: 'Esim. Ilmoitti sairastumisesta klo 7.15, poissa aamu- ja iltapäivävuoroista.',
      submitAbsence: 'Merkitse poissaolevaksi ja hae vuorot',
      affectedShiftsTitle: 'Vaihe 2: Vuorot, joilta tuuraaja puuttuu',
      noAffectedShifts: 'Ei työvuoroja, joilta tuuraaja puuttuu.',
      unassignedQueueTitle: 'Tuuraajaa odottavat vuorot',
      unassignedQueueSubtitle: 'Valitse alla oleva työvuoro arvioidaksesi korvaavat työntekijät.',
      noUnassignedQueue: 'Kaikki työvuorot on tällä hetkellä kohdistettu.',
      replacementCandidatesTitle: 'Vaihe 3: Korvaavat työntekijät',
      evaluatingFor: 'Haetaan tuuraajaa vuorolle',
      suitableBadge: 'Sopiva',
      unsuitableBadge: 'Ei sovellu',
      existingShiftsToday: 'Päivän muut vuorot',
      noOtherShiftsToday: 'Ei muita työvuoroja tälle päivälle',
      confirmReplacement: 'Merkitse tuuraajaksi',
      chooseShiftsTitle: 'Valitse työvuorot',
      chooseShiftsBody: (name) =>
        `${name} voidaan kohdistaa useampaan avoimeen vuoroon. Valitse, mille vuoroille tuuraaja tulee. Voit valita useamman.`,
      chooseShiftsConfirm: 'Kohdista valitut',
      noReplacementWarningTitle: 'Sopivaa korvaavaa työntekijää ei löytynyt',
      noReplacementWarningBody:
        'Yksikään vapaa työntekijä ei täytä kaikkia käytettävyys-, työaika-, päällekkäisyys- ja pätevyysehtoja. Tarkista perustelut alta tai selaa henkilöstöä manuaalisesti.',
      manualReviewTitle: 'Henkilöstön manuaalinen tarkastelu',
      manualReviewToggle: 'Tarkastele kaikkia työntekijöitä',
      forceAssignNote: 'Näyttää kaikki työntekijät riippumatta työajasta tai erikoispätevyydestä.',
      activeAbsencesTitle: 'Kirjatut poissaolot',
      noActiveAbsences: 'Ei kirjattuja poissaoloja.',
      restoreEmployee: 'Palauta käytettäväksi',
      absentOnDate: 'Poissa',
      selectShiftPrompt: 'Valitse yltä työvuoro, jolta tuuraaja puuttuu, nähdäksesi korvaavat työntekijät.',
      now: 'Nyt',
      stepWord: 'Vaihe',
      currentStepLabel: (step, label) => `Nyt vaihe ${step}: ${label}`,
      absenceAlreadyTitle: (name) => `${name} on jo kirjattu poissaolevaksi`,
      absenceAlreadyBody:
        'Tälle vuorolle ei kirjata poissaoloa uudelleen. Valitse korvaava työntekijä vasemmalta.',
      registerAnotherAbsence: 'Kirjaa toinen poissaolo',
      manualReviewHint:
        'Jokainen nimi on painike. Paina henkilöä, niin perustelut, päällekkäisyydet ja muut vuorot avautuvat.',
      showPerson: 'Avaa',
      steps: {
        absence: 'Poissaolo',
        shifts: 'Vuorot',
        candidates: 'Tuuraajat',
        confirm: 'Vahvistus',
      },
      stepHint: {
        absence: 'Kirjaa, kuka on poissa, jotta vuorot vapautuvat tuuraajalle.',
        shifts: 'Valitse vuoro, jolta tuuraaja puuttuu.',
        candidates: 'Valitse korvaava työntekijä. Manuaalisessa tarkastelussa tiedot avautuvat nimeä painamalla.',
        confirm: 'Tuuraaja on merkitty ja vuoro on taas suunnitelmassa.',
      },
      assignmentDoneTitle: 'Tuuraaja merkitty',
      assignmentDoneBody: (employee, customer) =>
        `${employee} on nyt kohdistettu kohteeseen ${customer}. Vuoro palautuu suunnitelmaan.`,
      assignmentDoneMany: (employee, count) =>
        `${employee} on nyt kohdistettu ${count} työvuoroon. Vuorot palautuvat suunnitelmaan.`,
      preferredCandidate: 'Ensisijainen',
      conflictsHeading: 'Päällekkäisyydet',
    },
    validation: {
      invalidTimeRange: 'Päättymisajan täytyy olla alkamisaikaa myöhäisempi.',
      missingTaskName: 'Syötä siivoustehtävän nimi.',
      missingCustomer: 'Valitse asiakas.',
      employeeNotFound: 'Valittua työntekijää ei löytynyt.',
      employeeAbsent: (name) => `${name} on merkitty poissaolevaksi eikä hänelle voida kohdistaa uusia vuoroja.`,
      employeeOffDuty: (name) => `${name} on vapaalla eikä ole käytettävissä työvuoroon.`,
      outsideWorkHours: (name, start, end) =>
        `Työvuoro on työntekijän ${name} normaalin työajan (klo ${start}–${end}) ulkopuolella.`,
      overlappingShift: (name, conflictTime, customerName) =>
        `Työvuorossa on päällekkäisyys: ${name} on jo vuorossa ${conflictTime} (${customerName}).`,
    },
    toasts: {
      employeeMarkedAbsent: (name, affectedCount) =>
        affectedCount > 0
          ? `Työntekijä ${name} merkitty poissaolevaksi. Tuuraaja puuttuu nyt ${affectedCount} työvuorolta.`
          : `Työntekijä ${name} merkitty poissaolevaksi.`,
      employeeRestored: (name) => `Työntekijä ${name} palautettu käytettäväksi.`,
      shiftReassigned: (employeeName, count) =>
        count > 1
          ? `${count} työvuoroa kohdistettu työntekijälle ${employeeName}.`
          : `Työvuoro siirretty uudelle työntekijälle (${employeeName}).`,
      shiftOverlapError: 'Työvuorossa on päällekkäisyys.',
      noSuitableReplacement: 'Sopivaa korvaavaa työntekijää ei löytynyt.',
      shiftSaved: 'Työvuoro tallennettu onnistuneesti.',
      shiftDeleted: 'Työvuoro poistettu.',
      taskSaved: 'Tehtävä tallennettu onnistuneesti.',
      taskCompleted: 'Tehtävä merkitty valmiiksi.',
      employeeSaved: 'Työntekijän tiedot päivitetty.',
      customerSaved: 'Asiakkaan tiedot päivitetty.',
      demoDataRestored: 'Alkuperäiset demotiedot palautettu.',
    },
  },
};

const PHRASE_FI: Record<string, string> = {
  'Office Cleaning': 'Toimistosiivous',
  'Sanitary Facilities': 'Saniteettitilat',
  'Floor Care': 'Lattioiden hoito',
  'Common Areas': 'Yleiset tilat',
  'Medical Hygiene': 'Terveydenhuollon hygienia',
  'Window & Glass': 'Ikkuna- ja lasipinnat',
  'Weekly Deep Cleaning': 'Viikkosiivous',
  'Office Maintenance Cleaning': 'Toimistotilojen ylläpitosiivous',
  'Sanitary Facilities Cleaning': 'Saniteettitilojen puhdistus',
  'Floor Washing': 'Lattioiden pesu',
  'Common Areas Cleaning': 'Yleisten tilojen siivous',
  'Window & Glass Cleaning': 'Ikkuna- ja lasipintojen puhdistus',
  'Medical Hygiene & Sanitary Cleaning': 'Terveydenhuoltotilojen hygieniasiivous',
  'Retail Floor & Sanitary Cleaning': 'Liiketilan lattia- ja saniteettisiivous',
  'Common Areas & Stairwell Cleaning': 'Yleisten tilojen ja porraskäytävien siivous',
  'Medical Facility Hygiene': 'Terveydenhuollon tilojen hygienia',
  'Floor Care & Weekly Deep Cleaning': 'Lattioiden hoito ja viikkosiivous',
  'Residential Common Areas': 'Asuinkiinteistön yleiset tilat',
  'Retail Floor & Sanitary Care': 'Liiketilan lattia- ja saniteettihoito',
  'Office & Glass Partition Cleaning': 'Toimisto- ja lasiseinien puhdistus',
  'Daily (Mon–Fri)': 'Päivittäin (ma–pe)',
  Daily: 'Päivittäin',
  'Daily (Evening)': 'Päivittäin (ilta)',
  '3x / week': '3 kertaa viikossa',
  '2x / week': '2 kertaa viikossa',
  'Weekly (Fridays)': 'Viikoittain (perjantaisin)',
  'Senior Cleaner': 'Kokenut siivooja',
  'Service Cleaner': 'Palvelusiivooja',
  'Floor & Maintenance Specialist': 'Lattia- ja huoltoasiantuntija',
  'Deep Cleaning Specialist': 'Perussiivouksen asiantuntija',
  'Facility Cleaner': 'Kiinteistösiivooja',
  'Office Cleaner': 'Toimistosiivooja',
  'Hygiene Specialist': 'Hygienia-asiantuntija',
  'Evening Shift Cleaner': 'Iltavuoron siivooja',
  'Glass & Office Cleaner': 'Lasi- ja toimistosiivooja',
  'Kamppi Business Wing, Floors 3–5': 'Kampin toimistosiipi, kerrokset 3–5',
  'Aleksanterinkatu 15 Lobby & Stairwells': 'Aleksanterinkatu 15, aula ja porraskäytävät',
  'Meilahti Outpatient Clinic, Wing B': 'Meilahden poliklinikka, siipi B',
  'Ruoholahti Atrium & Conference Center': 'Ruoholahden atrium ja kokouskeskus',
  'Vuosaari Residential Complex A–D': 'Vuosaaren asuinkokonaisuus A–D',
  'Itäkeskus Retail Gallery & Restrooms': 'Itäkeskuksen liikekäytävä ja saniteettitilat',
  'Hermannin rantatie Studio & Glass Bays': 'Hermannin rantatie, studio ja lasitilat',
  'Keycard picked up from main reception desk. Alarm code updated monthly.':
    'Avainkortti haetaan pääaulan vastaanotosta. Hälytyskoodi päivitetään kuukausittain.',
  'High foot traffic in main marble lobby. Use neutral stone detergent only.':
    'Pääaulan marmorilattialla on paljon kävijöitä. Käytä vain neutraalia kiviaineen pesuainetta.',
  'Strict sterile hygiene protocol required. Only Medical Hygiene certified staff may enter exam rooms.':
    'Vaaditaan steriili hygieniakäytäntö. Tutkimushuoneisiin pääsevät vain terveydenhuollon hygieniapätevyyden omaavat.',
  'Scrubber-dryer machine is stored in basement service closet B2.':
    'Yhdistelmäkone on kellarin huoltokomerossa B2.',
  'Includes sauna dressing rooms and laundry room floor sanitization.':
    'Sisältää saunan pukuhuoneet ja pesutuvan lattian desinfioinnin.',
  'Coordinate loading dock entry with night security guard after 17:00.':
    'Sovi lastauslaiturin kulku yövahtimestarin kanssa klo 17.00 jälkeen.',
  'Clean all acoustic glass walls in meeting pods on 4th floor.':
    'Puhdista 4. kerroksen neuvottelutilojen kaikki akustiset lasiseinät.',
  'Vacuum open workspace, empty recycling stations, wipe kitchenettes.':
    'Imuroi avoin työtila, tyhjennä kierrätyspisteet ja pyyhi keittiöt.',
  'Morning cleaning of executive suites, coffee stations, and reception glass doors.':
    'Aamusiivous johtajien huoneisiin, kahvipisteisiin ja vastaanoton lasioviin.',
  'Sweep and wet-mop stairwells A–D, wipe elevator buttons and railings.':
    'Lakaise ja nihkeämoppää porraskäytävät A–D, pyyhi hissien painikkeet ja kaiteet.',
  'Disinfect restrooms on floors 3–5 and restock soap and paper dispensers.':
    'Desinfioi kerrosten 3–5 saniteettitilat ja täydennä saippua- ja paperiannostelijat.',
  'Clean open-plan workstations, conference room tables, and pantry surfaces.':
    'Puhdista avokonttorin työpisteet, kokouspöydät ja keittiön pinnat.',
  'Clean main marble entrance hall, glass vestibule, and 4 floors of stairwells.':
    'Puhdista marmorinen sisääntuloaula, lasinen tuulikaappi ja neljä porraskäytävää.',
  'Detailed sanitization of auditorium seating, kitchen appliances, and lounge carpets.':
    'Puhdista auditorion istuimet, keittiön laitteet ja oleskelutilan matot perusteellisesti.',
  'Machine-wash central corridor tiles and polish entrance mats.':
    'Pese keskikäytävän laatat koneellisesti ja kiillota sisäänkäynnin matot.',
  'Run scrubber-dryer across ground floor atrium and loading corridor.':
    'Aja yhdistelmäkone pohjakerroksen atriumin ja lastauskäytävän yli.',
  'Remove fingerprints and streak marks from all 4th-floor glass meeting pods.':
    'Poista sormenjäljet ja raidat 4. kerroksen lasisista neuvottelutiloista.',
  'Deep clean shared sauna benches, shower walls, and laundry room drains.':
    'Puhdista yhteisen saunan lauteet, suihkuseinät ja pesutuvan lattiakaivot perusteellisesti.',
  'Evening restroom disinfection and food court perimeter floor mopping.':
    'Iltadesinfioi saniteettitilat ja moppaa ravintola-alueen lattian reunat.',
  'Sterile surface disinfection of exam rooms 1–8, waiting lobby, and clinical washrooms.':
    'Desinfioi steriilisti tutkimushuoneiden 1–8 pinnat, odotusaula ja kliiniset pesutilat.',
  'Standard daily workstation and breakroom cleaning.':
    'Työpisteiden ja taukotilan tavanomainen päiväsiivous.',
  'Lobby floor care and glass door polishing.':
    'Aulan lattian hoito ja lasiovien kiillotus.',
  'Deep clean conference suites and executive lounge.':
    'Puhdista kokoustilat ja johtajien oleskelutila perusteellisesti.',
  'Evening sterile clinic hygiene routine.': 'Illan steriili hygieniakierros klinikalla.',
  'Reported fever at 07:30. Unable to cover evening clinic shift.':
    'Ilmoitti kuumeesta klo 7.30. Ei voi hoitaa klinikan iltavuoroa.',
};

const FI_TO_EN: Record<string, string> = Object.fromEntries(
  Object.entries(PHRASE_FI).map(([en, fi]) => [fi, en])
);

export function localizeText(text: string, lang: Language): string {
  if (!text) return text;
  if (lang === 'fi') return PHRASE_FI[text] ?? text;
  return FI_TO_EN[text] ?? text;
}

export function toCanonical(text: string): string {
  const trimmed = text.trim();
  if (PHRASE_FI[trimmed]) return trimmed;
  return FI_TO_EN[trimmed] ?? trimmed;
}

export function textIncludes(stored: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [stored, localizeText(stored, 'en'), localizeText(stored, 'fi')].some((value) =>
    value.toLowerCase().includes(q)
  );
}

export function localizeTaskName(taskName: string, lang: Language): string {
  return localizeText(taskName, lang);
}

export function localizeFrequency(freq: string, lang: Language): string {
  return localizeText(freq, lang);
}

export function localizeServiceType(serviceType: string, lang: Language): string {
  return localizeText(serviceType, lang);
}
