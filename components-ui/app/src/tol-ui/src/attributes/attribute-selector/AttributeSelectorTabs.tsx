/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import type { ReactNode } from "react";

import { AdvancedSearchTab, MyFieldsTab, Tabs } from "../..";
import type { IEntityMeta, IRemoteTarget } from "../..";

/** Props for the AttributeSelectorTabs component. */
export interface PAttributeSelectorTabs extends IRemoteTarget {
  /** Contents displayed in the tab containing all selectable attributes. */
  allTabContents: ReactNode;
  /** Whether to show the advanced-search tab. */
  showAdvancedSearchTab?: boolean;
  /** Whether to show the user's custom-fields tab. */
  showMyFieldsTab?: boolean;
  /** Currently selected attribute names. */
  attributes: string[];
  /** Updates the selected attribute names. */
  setAttributes: (attributes: string[]) => void;
  /** ID of the user whose custom fields are displayed. */
  userId?: string;
  /** Reports nested overlay state to the parent selector. */
  handleNestedOverlayChange: (open: boolean) => void;
  /** Applies selection limits and synchronizes selected attribute metadata. */
  handleSetAttributes: (
    newAttributes: string[],
    maxSelections: number,
    setAttributes: (attributes: string[]) => void,
    entityMeta: IEntityMeta,
    objectType: string,
    setAttributeMeta?: (attributeMeta: any) => void,
  ) => void;
  /** Maximum number of attributes that may be selected. */
  maxSelections?: number;
  /** Metadata for all attributes available to the selector. */
  entityMeta: IEntityMeta;
  /** Receives metadata for the selected attributes. */
  setAttributeMeta?: (attributeMeta: any) => void;
}

/** Renders the all, advanced-search, and custom-field attribute selector tabs. */
export function AttributeSelectorTabs(props: PAttributeSelectorTabs) {
  const {
    objectType,
    dataSource,
    setAttributes,
    allTabContents,
    showAdvancedSearchTab,
    showMyFieldsTab,
    userId,
    attributes,
    handleNestedOverlayChange,
    handleSetAttributes,
    maxSelections,
    entityMeta,
    setAttributeMeta,
  } = props;
  
  return (
    <div className="tol-attribute-selector-tabs">
      <Tabs defaultActiveKey="all">
        <Tabs.Tab eventKey="all" title="All">
          {allTabContents}
        </Tabs.Tab>
        {showAdvancedSearchTab && (
          <Tabs.Tab eventKey="advanced" title="Advanced Search">
            <AdvancedSearchTab
              dataSource={dataSource}
              objectType={objectType}
              setAttributes={
                setAttributes as React.Dispatch<React.SetStateAction<string[]>>
              }
            />
          </Tabs.Tab>
        )}
        {showMyFieldsTab && userId && (
          <Tabs.Tab eventKey="myFields" title="My Fields">
            <MyFieldsTab
              objectType={objectType}
              dataSource={dataSource}
              userId={userId}
              value={attributes}
              onNestedOverlayChange={handleNestedOverlayChange}
              onChange={(newAttributes) => {
                handleSetAttributes(
                  newAttributes,
                  maxSelections!,
                  setAttributes,
                  entityMeta,
                  objectType,
                  setAttributeMeta
                );
              }}
            />
          </Tabs.Tab>
        )}
      </Tabs>
    </div>
  );
}
