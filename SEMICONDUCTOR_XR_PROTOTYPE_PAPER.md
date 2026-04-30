# FabLearn XR: A Browser-Based Virtual Lab Prototype for Semiconductor Education

## Abstract

This paper presents **FabLearn XR**, a browser-based virtual lab prototype designed to teach core semiconductor manufacturing concepts through interactive learning. The prototype focuses on clarity and guided engagement rather than heavy simulation complexity. It covers the semiconductor manufacturing process and key technologies, fab operations and yield management, smart production and digital transformation, and a competency-based training model for semiconductor engineers. The system was implemented using **HTML, CSS, JavaScript, and Three.js** to create a lightweight 3D learning environment that runs in a web browser. The learning flow follows a simple structure: **instruction -> interaction -> feedback -> explanation**. Users move through seven process modules, complete action-based tasks, inspect labeled 3D scene elements, and answer a quiz for each step. The project demonstrates how XR-style interactive learning can make semiconductor education more accessible, visual, and practical for beginners.

## 1. Introduction

Semiconductor manufacturing is one of the most advanced industrial processes in the world. However, many of its concepts are difficult for beginners to understand because they involve microscopic structures, complex equipment, strict process control, and a tightly connected production flow. Traditional teaching methods often rely on slides, diagrams, and lectures. While these are useful, they do not always help learners connect process theory with equipment behavior, factory operations, and practical engineering decision-making.

To address this, this project created **FabLearn XR**, a browser-based virtual lab prototype that teaches semiconductor concepts through direct interaction. Instead of only reading about wafer preparation, oxidation, lithography, etching, inspection, and packaging, the learner performs actions inside a guided digital environment and receives immediate feedback. The design is intentionally simple so that the focus remains on conceptual clarity, process awareness, and training value.

Although the prototype is not a full industrial simulator, it functions as an **XR-inspired educational system** because it provides an immersive, spatial, interactive learning experience where users engage with virtual objects, process tools, and structured feedback in a way that resembles practical lab training.

## 2. Project Goal and Learning Objective

The main goal of the project is to help learners understand how a semiconductor device moves through the major stages of manufacturing and how engineering decisions, equipment control, and quality monitoring affect the final result.

The learning goal of the prototype is:

> **Users should understand the major semiconductor manufacturing stages, the purpose of each step, how fab operations affect yield and quality, and how digital tools can support training and process awareness.**

More specifically, by the end of the prototype, users should be able to:

1. Identify the main stages of semiconductor production from wafer preparation to packaging and test.
2. Explain the role of key technologies such as oxidation, photoresist coating, lithography, etching, metrology, and packaging.
3. Recognize how fab operations, defect control, and yield analysis influence manufacturing success.
4. Understand how digital interfaces, process monitoring, and guided simulation can support smart production and workforce training.
5. Relate interactive learning tasks to the competencies expected from semiconductor engineers.

## 3. Topic Coverage

The prototype was designed to address the required topics in a structured way.

### 3.1 Semiconductor Manufacturing Process and Key Technologies

The prototype includes seven process modules:

1. **Silicon Wafer Preparation**
2. **Thermal Oxidation**
3. **Photoresist Coating**
4. **Photolithography**
5. **Development and Etch**
6. **Inspection and Metrology**
7. **Packaging and Test**

These modules introduce the learner to the flow of wafer fabrication and back-end assembly. Each module explains the process concept, the related physics, real-world product examples, quality checks, and operator notes.

### 3.2 Fab Operations and Yield Management

The prototype goes beyond simple process names by showing process parameters, mission tasks, metrology checks, defect concepts, and yield-related feedback. For example, the inspection module introduces defect scanning and yield maps, while other modules emphasize flatness, thickness control, critical dimensions, and process windows. This helps learners see that manufacturing is not just a sequence of steps, but a sequence of controlled decisions that affect yield.

### 3.3 Smart Production and Digital Transformation Management

The system includes digital features such as:

- live process status
- mission progress tracking
- structured operator notes
- quality metrics
- interactive scene labels
- badge and rank feedback
- per-step quiz progression

These elements reflect the role of digital tools in modern fabs, where engineers use dashboards, metrology data, tracking systems, and process analytics to manage production intelligently.

### 3.4 Competency Framework and Practical Training Model

The prototype is also a training model. It guides users from basic recognition to task completion and explanation. It supports the development of several engineering competencies:

- process knowledge
- tool awareness
- quality and metrology awareness
- defect and yield thinking
- step-by-step operational discipline
- reflective learning through quizzes and feedback

## 4. Prototype Design

The prototype was designed around a simple educational sequence:

**Instruction -> Interaction -> Feedback -> Explanation**

This structure was chosen because it mirrors a practical training environment.

### 4.1 Instruction

Each step begins with a clear module title, live lab brief, learning goal, and scenario description. This gives users context before they interact with the simulation.

### 4.2 Interaction

Users perform action-based tasks such as:

- inspect wafer surface
- run CMP polish
- load furnace
- spin coat resist
- align photomask
- expose pattern
- run defect scan
- dice wafer
- run functional test

Users can also click labeled 3D objects in the scene to inspect tools, materials, and measurements.

### 4.3 Feedback

When an action is completed, the system responds immediately through:

- updated mission progress
- scene changes
- status messages
- score updates
- HUD updates
- unlocked quiz content

This feedback is important because it helps the user connect action with process outcome.

### 4.4 Explanation

After each step, the learner can review explanations in the Learn, Data, and Quiz panels. These include concept descriptions, key physics, quality checks, real-world applications, and quiz explanations.

## 5. What Was Built

The project produced a **browser-based 3D semiconductor virtual lab** called **FabLearn XR**. The application is organized as a single-page interactive web experience with the following major features:

- a multi-step semiconductor process flow
- a 3D viewport with interactive scene objects
- labeled simulation hotspots
- mission-based action buttons
- process metrics and quality checks
- product examples for each manufacturing stage
- a gamified scoring, rank, and badge system
- one quiz for each process step
- responsive layout for smaller screens

The prototype is intentionally lightweight. It does not attempt to reproduce real equipment physics with high fidelity. Instead, it provides a clear and meaningful representation of semiconductor processes suitable for education and demonstration.

## 6. Technology and Platform Choice

The prototype was built using:

- **HTML** for structure
- **CSS** for layout, interface styling, and responsiveness
- **JavaScript** for state management and user interaction
- **Three.js** for 3D scene rendering and interactive objects

### Why Three.js was used

Three.js was selected because it allows the project to create an immersive 3D learning experience directly in the browser without requiring a heavy engine or specialized installation. It also supports interactive geometry, animation, and object selection, which are useful for educational simulation.

This choice supports the project goals because it makes the prototype:

- accessible
- easy to run
- visually engaging
- suitable for demonstration and training

## 7. Application and Code Structure

The application was divided into clear files, with each file handling a specific responsibility.

### 7.1 `index.html`

This file defines the structure of the application. It contains the main layout:

- left panel for process flow and lab brief
- center 3D viewport
- right panel for learning content, data, mission tasks, and quizzes

It also includes the loading screen, HUD elements, and tabbed content areas.

### 7.2 `css/styles.css`

This file controls the visual design of the prototype. It includes:

- panel styling
- responsive layout behavior
- label styles
- button states
- quiz interface styling
- progress bars
- mobile layout adjustments

The CSS was written to make the prototype readable, structured, and visually immersive without becoming overly complex.

### 7.3 `js/data.js`

This file contains the learning content and process configuration. It defines:

- the learning modules
- process descriptions
- scenarios
- real-world product examples
- quality checks
- metrics
- actions
- quiz questions
- badge and rank rules

This file is important because it separates educational content from rendering logic.

### 7.4 `js/scenes.js`

This file builds and manages the 3D scenes. It handles:

- renderer and camera setup
- lighting
- scene construction for each process step
- interactive objects
- label registration
- hover and click behavior
- label layout updates

It represents the visual and interactive layer of the prototype.

### 7.5 `js/ui.js`

This file handles the main learning and interaction logic. It manages:

- current step state
- mission progress
- score and streak
- rank and badges
- information panel updates
- action completion
- quiz rendering
- step navigation
- feedback messages

It acts as the controller of the learning experience.

### 7.6 `js/app.js`

This file initializes the application after loading and starts the main experience.

## 8. What Was Applied and Why

Several design and educational principles were applied in this project.

### 8.1 Modular Learning

The semiconductor process was broken into seven modules. This was done to reduce cognitive overload and help learners understand one stage at a time.

### 8.2 Action-Based Learning

Instead of passive reading, the user performs process-related tasks. This was applied because interaction improves engagement and supports procedural understanding.

### 8.3 Immediate Feedback

Every action produces a visible response. This was applied to reinforce cause-and-effect learning and keep the learner oriented.

### 8.4 Visual Labeling

Interactive scene labels were used to identify tools, films, defects, and measurements. This was applied because spatial labeling helps beginners connect names, functions, and positions inside the virtual lab.

### 8.5 Quiz Reinforcement

A quiz was added for each step to confirm learning before the user moves forward. This was applied to transform the prototype from a visual walkthrough into a structured educational exercise.

### 8.6 Gamified Progress

Scores, ranks, and badges were included to improve motivation and progression awareness. This was applied carefully so that the experience remains educational rather than distracting.

### 8.7 Simplicity

The prototype avoids unnecessary complexity. This was intentional because the project goal was conceptual clarity, not industrial-grade simulation depth.

## 9. Semiconductor Engineering Competency Framework

The prototype supports a practical training model aligned with early-stage semiconductor engineering competencies.

### 9.1 Foundational Competencies

- understanding manufacturing flow
- recognizing key process tools
- understanding basic process-purpose relationships

### 9.2 Operational Competencies

- following a structured process sequence
- understanding the importance of process parameters
- recognizing the role of inspection and metrology

### 9.3 Quality and Yield Competencies

- identifying how defects affect product outcome
- understanding why measurement matters
- connecting process control to yield performance

### 9.4 Digital Competencies

- reading process dashboards
- interpreting digital status feedback
- engaging with simulation-based training

This makes the prototype suitable as an introductory learning tool for students, trainees, or junior engineers.

## 10. Practical Application of the Prototype

The prototype can be applied in several educational and training contexts:

1. **Classroom demonstration**  
   Instructors can use the prototype to explain semiconductor manufacturing visually.

2. **Self-paced student learning**  
   Students can explore modules independently and learn through guided interaction.

3. **Introductory workforce training**  
   New semiconductor trainees can use the system as a pre-lab or pre-fab orientation tool.

4. **Digital transformation showcase**  
   The prototype can demonstrate how digital interfaces and immersive learning can support modern engineering education.

5. **Competency assessment support**  
   The action-and-quiz structure can help trainers observe how learners understand process sequence and step purpose.

## 11. Discussion

The project shows that an XR-style educational prototype does not need to be highly complex to be effective. A simple but well-structured experience can already improve how learners understand abstract and invisible processes. Semiconductor manufacturing is difficult to teach because most events happen inside equipment or at scales too small to see directly. By visualizing steps, linking them to actions, and reinforcing them with explanations and quizzes, the prototype makes those concepts easier to grasp.

Another important contribution of the project is that it combines **technical process content** with **operations thinking** and **training design**. The learner is not only told what oxidation or etching is, but also why process control, inspection, yield, and operator discipline matter in real fab environments.

At the same time, the prototype has limitations. It does not model exact industrial physics, real process timing, or advanced factory analytics. It is best understood as an educational prototype rather than a production training system. Future improvements could include WebXR support, multi-user training, instructor dashboards, expanded quizzes, and deeper process branching.

## 12. Conclusion

FabLearn XR is a simple but effective browser-based virtual lab prototype for semiconductor education. It teaches semiconductor manufacturing through structured interaction, guided explanation, and visual process representation. The project covers core manufacturing technologies, fab operations, yield awareness, digital transformation concepts, and competency-based training principles.

The project goal was achieved by building a system where users can:

- learn the sequence of semiconductor manufacturing
- interact with virtual process tasks
- receive immediate feedback
- inspect labeled tools and materials
- answer a quiz for each module
- connect manufacturing steps to real product applications

The prototype demonstrates that interactive XR-style learning can improve clarity and engagement in semiconductor education while remaining technically simple and accessible.

## 13. Summary of What I Did

In this project, I:

1. Defined a learning goal focused on understanding semiconductor manufacturing through guided interaction.
2. Chose a browser-based Three.js approach to create a lightweight virtual lab prototype.
3. Built a step-by-step process flow covering wafer preparation, oxidation, coating, lithography, etching, inspection, and packaging.
4. Designed a learning structure based on instruction, interaction, feedback, and explanation.
5. Added labeled 3D objects so users could inspect tools, materials, and measurements visually.
6. Included process data, quality checks, operator notes, and real-world product examples.
7. Added gamified features such as score, rank, badges, and per-step quizzes to reinforce learning.
8. Kept the system simple so it could clearly demonstrate the concept without unnecessary technical complexity.
