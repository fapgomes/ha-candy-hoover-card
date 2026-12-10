# Candy and Hoover Card for Home Assistant

A dashboard card for a washing machine of the
[Candy and Hoover Appliances](https://github.com/fapgomes/ha-candy-hoover)
integration. It starts a program the way the manufacturer's app does, and then
follows the wash to its end.

> This is an unofficial community project. It is not affiliated with, endorsed
> by or supported by Candy, Hoover or Haier.

[![Open your Home Assistant instance and open a repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=fapgomes&repository=ha-candy-hoover-card&category=plugin)

## What it does

- **Before a wash**: the start screen, in the order of the manufacturer's app.
  Program, temperature, spin speed, soil level (for programs that have one),
  start delay, auto dosing of detergent and softener, how long the program
  takes and when it will end, and **Start**.
- **Empty tanks**: when the machine doses from a tank it reports as empty, the
  card says so before you start, and asks **Start anyway?** when you press
  **Start**.
- **During and after a wash**: the state, the phase, the time left, when it
  ends and how far it is, with the buttons that make sense at that moment.

| State | The card shows | Buttons |
| --- | --- | --- |
| Idle | The start screen | Start |
| Running | Phase, time left, end time, progress, program, temperature and spin speed | Pause, Stop |
| Paused | The same, with the countdown paused | Resume, Stop |
| Delayed start | When it starts, how long until then, when it ends | Cancel start |
| Finished | When it finished, with the day when it was not today | Turn on Keep Fresh, once the integration can |
| Keep Fresh | Since when the laundry has been kept fresh | Stop |
| Error | The error code | Stop |
| Switched off | That the machine leaves the network when it is off | |

While remote control is off on the machine, the card shows everything but its
buttons cannot be pressed.

**History** in the corner of the card lists the last five washes: when each
started, the program, temperature, spin speed, how long it took, and whether it
finished, was stopped or is still going. The title says how many days of
history there were to read. **Repeat** fills in the start screen with the
program, temperature and spin speed of that wash, for a program that is still
saved; pressing **Start** is still up to you.

The washes come from what Home Assistant records of the machine, so they reach
back as far as its recorder keeps states (10 days unless changed with
`purge_keep_days`) and at most 30 days. A wash that was started on the machine
or in the manufacturer's app is there too. The soil level of a wash is not
recorded, so **Repeat** leaves it as the program sets it.

**Repeat** needs the name of the program each wash ran, which comes from the
**Program name** sensor of the integration (version 0.7.0 and newer). Washes
recorded before that sensor existed show no program, and cannot be repeated.

The programs of the manufacturer's app that it sends as a recipe, such as its
special care programs, are not numbered programs of the machine, which keeps
reporting the program before them. With the **App recipe** sensor of the
integration (version 0.8.0 and newer), the card says **Program sent by the app** for them, on the card
and in the history, and does not offer to repeat them.

**Statistics**, next to **History**, works out figures from the same recorded
washes: how many finished and how many were stopped, the average time of a
finished wash, the time spent washing, the most used programs and how many
washes ran cold, up to 30 °C, at 40–50 °C and at 60–90 °C. It covers the days
the recorder keeps, which its title says.

With the **Cycles** sensor of the integration (version 0.9.0 and newer), the
statistics start with the washes the integration counted, from the day the
sensor was added and for as long as it is kept, beyond the days of the
recorder: how many reached their end and the most used programs. The counts of
the manufacturer's app, its maintenance counters and its load and consumption
figures are not available on your network, so they are not there.

**Start** waits, showing **Starting…**, until the integration says whether the
machine took the program, which can take some seconds. It cannot be pressed
again meanwhile.

It needs the **Candy and Hoover Appliances** integration. From its version
0.7.0 the card also shows the name of the running program, the load capacity
and a description of the chosen program, and how far a wash is. With an older
version it shows the rest.

There are two layouts:

- **List** (the default): everything in view, one line each, like the
  manufacturer's app.
- **Compact**: programs as buttons and the values in a summary. Tap a value to
  change it.

## Requirements

- Home Assistant 2026.9.0 or newer.
- The [Candy and Hoover Appliances](https://github.com/fapgomes/ha-candy-hoover)
  integration, with a washing machine.

## Installation

### With the Marketplace (recommended)

[![Open your Home Assistant instance and open a repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=fapgomes&repository=ha-candy-hoover-card&category=plugin)

The Marketplace is part of Home Assistant 2026.11 and newer.

1. Click the button above. If the Marketplace does not know this repository
   yet, go to **Settings > Marketplace**, select **Add from link** in the
   upper-right corner, enter `https://github.com/fapgomes/ha-candy-hoover-card`
   under **GitHub link**, choose the dashboard category, and select **Add**.
2. Install **Candy and Hoover Card** and reload the browser.

### Manual

1. Copy every file of the `dist` directory into
   `<config>/www/candy-hoover-card/` in your Home Assistant configuration.
2. Go to **Settings > Dashboards**, open the menu in the upper-right corner and
   select **Resources**. Add `/local/candy-hoover-card/ha-candy-hoover-card.js`
   as a **JavaScript module**.
3. Reload the browser.

## Configuration

Add the card from the card picker (**Candy and Hoover washing machine**) and
choose the washing machine and the layout in its settings. With a single
washing machine there is nothing to choose.

In YAML:

```yaml
type: custom:candy-hoover-card
device_id: <the washing machine>   # optional with a single washing machine
layout: list                       # list (default) or compact
```

| Option | Required | Meaning |
| --- | --- | --- |
| `device_id` | no | The washing machine; needed only when there is more than one |
| `layout` | no | `list` (default) or `compact` |
| `title` | no | Heading of the card; the name of the device by default |

The card finds the entities of the machine by itself, whatever their names. It
shows its own texts in English or Portuguese, following the language of your
user profile. Times, days and numbers follow your profile too: its time
format, its number format and its time zone, the browser's or the server's.
Temperatures are shown in the unit Home Assistant shows them in, such as °F.
States, phases and program descriptions come translated by the integration.

## A notification when the wash ends

The card can only tell whoever has the dashboard open. To be told on your phone
when a program finishes, add an automation. The entity id of the **State**
sensor depends on the language of Home Assistant; find it on the device page of
the washing machine.

```yaml
alias: Washing machine finished
triggers:
  - trigger: state
    entity_id: sensor.washing_machine_state
    to: finished
actions:
  - action: notify.mobile_app_<your_phone>
    data:
      title: Washing machine
      message: The program has finished. The laundry is ready.
```

To be told when the machine goes on to Keep Fresh, add a second trigger with
`to: keep_fresh`.

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

## License

[GPL-3.0-only](LICENSE).

## Support the project

If this project is useful to you, consider buying me a coffee to help keep it going:

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-fapgomes-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/fapgomes)
