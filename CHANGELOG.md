# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.3.0] - 2026-12-09

### Added

- **Statistics**, next to **History**: finished and stopped washes, average
  time, time spent washing, most used programs and washes by temperature, from
  what Home Assistant recorded of the machine over the days it keeps.

## [0.2.0] - 2026-12-09

### Added

- A program the manufacturer's app sends as a recipe, such as its special care
  programs, is shown as **Program sent by the app** instead of the name of the
  program before it, on the card and in the history, and is not offered for
  **Repeat**. It needs the **App recipe** sensor of the integration; without
  it the card is as before.

## [0.1.1] - 2026-12-09

### Fixed

- **Start** waits, showing **Starting…**, until the integration says whether
  the machine took the program, and cannot send a second start meanwhile.
  Version 0.7.0 of the integration checks that the machine took the program,
  which can take some seconds.

## [0.1.0] - 2026-12-09

### Added

- Dashboard card for a washing machine of the **Candy and Hoover Appliances**
  integration, found by itself when there is only one.
- Start screen in the order of the manufacturer's app: program, temperature,
  spin speed, soil level, start delay, auto dosing of detergent and softener,
  duration and end time, load capacity and a description of the program.
- Warning of an empty detergent or softener tank before starting, and
  **Start anyway?** when starting with one.
- The machine in every state: running, paused, delayed start, finished, Keep
  Fresh, error and switched off, with the time left, the end time, the
  progress and the buttons that make sense at that moment.
- **History** with the last five washes recorded by Home Assistant, the days
  it covers, and **Repeat** to fill in the start screen as a wash was.
- Two layouts, **List** and **Compact**, and a settings form in the dashboard
  editor.
- Texts in English and Portuguese.
