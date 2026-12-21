<!--
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
-->

# Changelog

## tol-ui `7.0.2`

21-12-26

- Logout handles Keycloak session as well as local token
- Login returns is_token as well (contains information about a user), which is
  needed to handle logout

## tol-ui `7.0.1`

17-12-26

- Minor bug fix for editable statuses

## tol-ui `7.0.0`

15-12-26

- The ability to have Boards on any app
- Genome Note Search list view (TOLP-10011) bug fixes
- `subforms` component
- `form drawer` component
- `keyword` form component
- `number input` form component
- Split form files into more manageable components
- Added config to show a side nav on forms
- Created a form side nav that shows the status of the current form a user is filling in
- Allow nested objects in a json schema to be rendered in a form
- Allow arrays of nested objects in a json schema to be rendered in a form
- Added new props to allow 'required' to be shown instead of `RequiredAsterisk`
- Added 'read-only', 'required', 'recommended' tags to form fields
- Fixed some styling issues with forms

## tol-ui `6.8.2`

10-12-26

- Bug fix: Nav button text colour with incorrect override
- Adding the option to pass a queryClient into SmartApp

## tol-ui `6.8.1`

09-12-26

- Bundled the new SVG file

## tol-ui `6.8.0`

09-12-26

- Added the AI Assistant UI - TOLP-10439
- Updated table download code

## tol-ui `6.7.0`

08-12-26

- Changed LOCAL_API_DATA_PATH to DATASPACE

## tol-ui `6.6.0`

24-11-26

- Final adaptations for cards & other small changes

## tol-ui `6.5.0`

17-11-26

- Adding ability to have extra elements render on the RemoteAutoComplete

## tol-ui `6.4.0`

12-11-26

- Deal with incoming filter controls on dates and multiselect (e.g. negate)
- Field level options adaptation
- Point TOL_DS and CORE_CONFIG_DS at Quasar

## tol-ui `6.3.1`

09-11-26

- Add custom options to config drawers
- Add component wide options to Board Cards
- Correct filter pass through on boards

## tol-ui `6.3.0`

29-10-26

- Allow filtering on dict fields in UI TOLP-10320
- Fixed bug: Null values causing UI errors TOLP-10352
- Fixed bug: Cannot filter on provenance fields in a filter config drawer TOLP-10367
- Automatic edit mode on board creation
- Removed navbar fade as too many scenarios to consider - use drop shadow on scroll instead
- Ability to get values from localStorage via queryParams in nav config
- Adding upsert capabilities to SQLiteDataSource
- Adding new getCount method for both TSDataSource and SQLiteDataSource
- Adding tests for both new features
- Adding NetworkMode to the useQueryData hook

## tol-ui `6.2.0`

23-10-26

- Added the ability to show a keyboard binding on a button
- Added a `useAutosave` hook
- Added an `AutosaveStatus` component
- Added the ability to retrieve the word count from the tiptap text editor
- BGA bugs/issues after 30/09 Council Meeting
  - Corrected form issues
  - Various CSS issues
  - New CSS variables
  - 'Edit Board' button is clearer
  - Subtle text values are clearer on tables and 'none' values

## tol-ui `6.1.0`

21-10-26

- Adding onMinus function to run when removing a 'multiple' form input
- Adding a rowButton that can live alongside the minus button form a form input
- Allowing deepestEqual to account for Date types
- Exporting IUpsertData interface

## tol-ui `6.0.1`

20-10-26

- Changing TOL_DATA to use QUASAR first if available

## tol-ui `6.0.0`

14-10-26

- Generic list config drawer for list components
  - Datapoint renderers
  - Default page size
  - Default sort by
- Add scrollable list layer to generic paginated components
- Add config to boards, views, zones
- Add options to boards, including custom headers
- Fixed bug: action modal causing too many renders (screen goes blank)
- Timelines (original, remote, board)

## tol-ui `5.7.2`

05-10-26
- Added optional search-first/manual-entry mode to `FormAllInOne`, including async result prefilling
- Fixed bug: Sunburst not showing legend on load
- Fixed bug: Higher cardinality fields not showing for breakDownBy on charts
- Fixed bug: Overhanging multi-select filters
- Capped the size that a filter description can be. If it's too large, it scrolls

## tol-ui `5.7.1`

01-10-26
- Fixed bug on ProgressBarPopUp
- Added className and style to StaticMessage
- Adding filter prop to RemoteAutoComplete

## tol-ui `5.7.0`

29-09-26
- Adding SQLiteDataSource to handle offline functionality
- Added new operator interfaces/classes
- Fixed Sqlite initialisation for native devices

## tol-ui `5.6.1`

28-09-26
- Dependency hotfix for sqlite

## tol-ui `5.6.0`

22-09-26
- BGA & Generic
  - Generic base/remote component wrappers (TOLP-10249)
  - Generic useComponentData hooks (TOLP-10249)
  - Generic remote data list component wrapper (TOLP-10262)
  - Add 'Detail Card' to boards (TOLP-10262)
  - Temp config drawer for object detail (TOLP-10262)

- Navigation
  - Added configurable route parameter converters, including `dashesToSpaces`

- Track
  - Added ProgressBar component
  - Allowed UserProfile functions to be passed within the profile config to SmartApp
  - Allowed form checkboxes to use async functions
  - Added 'disabledWhen' prop that allows for dynamic disabling of form 
  items (e.g a checkbox is not checked)
  - Added offline service class to initialize a sqlite database locally 
  (look at services/offline/README.md for more detail on the offline service)

## tol-ui `5.5.0`

21-09-26

- IconLinkText and IconLinkTextsViewer

## tol-ui `5.4.0`

16-09-26

- Param Boards

## tol-ui `5.3.0`

11-09-26

- Relationship Picker for DataPoints
- Refactor DataPoint Editors
- Fixed config drawer bug where default sort attribute could be undefined in entity meta
  and cause rendering issues.
- Fixed a bug with `prefect_api_path` was previously `prefect_api_data_path`

## tol-ui `5.2.1`

07-09-2026

- Fixed a styling issue with `multipleFormComponent`
- Fixed a bug in `formAllInOne`
- Added additional config options to `userProfile` to override base config and behaviour,
  to allow for more complex form logic.

## tol-ui `5.2.0`

02-09-2026

- Created RemoteObjectDetail component
- Added returnFields prop to AutoComplete

## tol-ui `5.1.0`

27-08-2026

- Added mobile nav bar option on Navigation component and SmartApp
- Added ability to hide the nav bar completely from chosen pages
- Given Button the option for center placement
- The profile page now has an option for a logout button to be added

## tol-ui `5.0.0`

26-08-2026

- Added Provenance UI picker!
- Fixed bug where filter pass through did not work on hard-coded pages
- Added multi-hop translations for relationships
- Added filterPassThrough to Zones

## tol-ui `4.0.13`

17-08-2026

- Added new LinkGroups data point renderer

## tol-ui `4.0.12`

13-08-2026

- Fixed dates being erroneously displayed in the TitleTooltip when filtering an integer field
- Fixed strange wrapping in the TitleTooltip when long field names are present
- Added a button to TitleTooltip to copy the ID of the current entity
- Removed old ID fix for entitymeta

## tol-ui `4.0.11`

12-08-2026

- Added capacitor functionality to Login component to allow mobile app redirects

## tol-ui `4.0.10`

06-08-2026

- Fixed bug: defaultFilter acting as a base stopping live filters being removed

## tol-ui `4.0.9`

06-08-2026

- Added optional icon and tooltip support to the `Tag` component.
- Added automatic dark/light mode support via shared `isDarkMode` usage and media-query listener cleanup.

## tol-ui `4.0.8`

05-08-2026

- Added two new components `BreadcrumbNav` & `RemoteBreadcrumbNav`
- Added a function call to clear `PopUpMessage` on MVP reset.
- Add advanced translations to Zones
- Add filter exclude incoming to Zones and Components
- Increase 'allowed cardinality' for break down by on charts

## tol-ui `4.0.7`

30-07-2026

- Added footer content override for `SmartApp`

## tol-ui `4.0.6`

28-07-2026

- Updated table download modal to use dataSource

## tol-ui `4.0.6`

28-07-2026

- Updated table download modal to use dataSource

## tol-ui `4.0.5`

27-07-2026

- Fixed bug: filterPassThrough not working on boards
- Fixed bug: No shadow on top board bar
- Added solid nav on scroll when header is present
- Added 'live' indicator for boards
- Added auth api path env var

## tol-ui `4.0.4`

23-07-2026

- Fixed bug: Delete on MyBoards erroring
- Fixed bug: Copying boards/views erroring
- Fixed bug: Table flickering on load
- Fixed bug: `AmalgamateRequestedFields` error for ~ notation
- Fixed bug: Markdown overflows widget
- Fixed bug: BoardTable doesn't give button until reload
- Fixed bug: Boards don't have correct loading
- Fixed bug: Squashed Statistics component screens

## tol-ui `4.0.3`

22-07-2026

- Fixed bug: Form issue for profiles (use queryKey as the form identifier)
- Adding prop to SmartApp to remove the footer

## tol-ui `4.0.2`

20-07-2026

- Added datetime filter specificity.
- DefaultFilter is now only defaulted to for above components and not self.
- Fixed bug: Can not remove a saved filter in a filter drawer.
- Fixed bug: Filters are not being calculated in the utility bar tooltips.

## tol-ui `4.0.1`

17-07-2026

- Fixed bug: requestedFields for fields used in Cell Renderer params
- Fixed bug: Filters are not being calculated in the utility bar tooltips.

## tol-ui `4.0.0`

16-07-2026

- Refer to the BOARD EPIC on JIRA for full tickets/changes in this release.
- [TOLP-9811](https://jira.sanger.ac.uk/browse/TOLP-9811)
- Style overhaul with CSS variables
- Fixed bug: Inconsistent filters on mode changes
- Fixed bug: Overflowing multi select filters when many options selected

## tol-ui `3.5.8`

16-06-2026

- Added the Card cell renderer and Markdown parameter type

## tol-ui `3.5.7`

12-06-2026

- Added the DOWNLOAD button type
- Added the `cleanable` and `searchable` SingleSelect options

## tol-ui `3.5.6`

28-05-2026

- Added configurable tours commenced by `processTour` (including the first tour for adding a zone)

## tol-ui `3.5.5`

21-04-2026

- Added Priority cell renderer
- Fixed bug: Table download - columns with duplicate display names are silently overwritten

## tol-ui `3.5.4`

30-04-2026

- Allow for DataPointRenderers to access current and parent data objects
- Link DataPointRenderer now requires a `Text` parameter

## tol-ui `3.5.3`

29-04-2026

- Fixed bug: Sort aggregation labels for Bar Charts.

## tol-ui `3.5.2`

27-04-2026

- The TitleTooltip on utility bars for zones and components on boards now show the ID of said
  zone or component.

## tol-ui `3.5.1`

21-04-2026

- Added JsonEdit component
- Removed the need to be in edit mode to change page sizes on tables
- Added actionDataSource to change how actions are fetched
- Added the option to use the new :aggregations endpoint. The previous endpoint by this name has been renamed to :aggregations_legacy.
  Bar charts now use the new endpoint, but sunbursts remain on the old on

## tol-ui `3.5.0`

20-04-2026

- Adding actions to BoardTables using role and action tables

## tol-ui `3.4.5`

16-04-2026

- Adding editable cells to Board Table (TOLP-9715)
- Fixed status editing to work with the backend on :action endpoint

## tol-ui `3.4.4`

10-04-2026

- Fixed bug: NormaliseCaps only replacing the first period in a system name
- Fixed bug: Link renderer's display value defaulting to `value` even when of type object (TOLP-9731)
- Fixed bug: Image renderer - cannot click on whole image to open modal
- Fixed bug: Advanced search removing all selected fields (TOLP-9702)

## tol-ui `3.4.3`

08-04-2026

- Fixed bug: Fixed MVP table actions. It now uses props.dataObject.'attribute' instead of props.value
- Fixed bug: Dark mode key bug on map tooltips
- Fixed bug: Amalgamate requested fields race condition
- Fixed bug: `Undefined` filter causing 500 on group stats endpoint

## tol-ui `3.4.2`

07-04-2026

- Fixed bug: FilterConfigDrawer deals with undefined filters

## tol-ui `3.4.1`

07-04-2026

- Fixed bug: components not loading when no filter is passed to a zone (TOLP-9700)
- Updated map overlay styling for dark mode

## tol-ui `3.4.0`

02-04-2026

- Multi-select filter options are now filterable (TOLP-8099)
- `generateFilter` now reverts to the defaultFilter if no other filters are present (at a attribute and operator level)

## tol-ui `3.3.0`

26-03-2026

- `More` & `Unknown` sections of the Sunburst visualisation are now clickable (TOLP-7103)
- Deal with the 0 vs null/undefined DataPoint issue (TOLP-9664)
- Removed max-width for content on SmartApp
- Date picker for dates on editable cells (TOLP-9645)

## tol-ui `3.2.3`

26-03-2026

- Added changelog file to track tol-ui version updates and changes
