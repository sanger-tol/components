/*
SPDX-FileCopyrightText: 2023 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { useEffect, useState } from "react";
import {
  ADD_ZONE_TOUR,
  BOARD_ENTITIES,
  Button,
  BUTTONS,
  defineBoardEntityInParent,
  Modal,
  normaliseCaps,
  PopUpMessage,
  postAddBoardEntity,
  processTour,
  RequiredAsterisk,
  SingleSelect,
  TsDataSource,
  useApp,
} from "../..";
import type {
  IView,
  PBoard,
  TLabelAndValueData,
} from "../..";

export interface PZoneCreationModal extends PBoard {
  open: boolean;
  setOpen: any;
  viewId: string;
  view: IView;
  setView: (view: IView) => void;
}

export function ZoneCreationModal(props: PZoneCreationModal) {
  const { open, setOpen, view, setView, boardDataSource } = props;
  const { defaultDataspace, allowedDataspaces } = useApp();

  const dataSourceInstanceList: TLabelAndValueData = (allowedDataspaces ?? []).flatMap((dataspace) => {
    const id = dataspace.getDataSourceInstanceId();
    return id ? [{ label: normaliseCaps(id), value: id }] : [];
  });
  const [dataSourceInstance, setDataSourceInstance] = useState<string>("");
  const [dataspace, setDataspace] = useState<TsDataSource>();
  const [objectTypesLoading, setObjectTypesLoading] = useState(false);
  const [objectTypesList, setObjectTypesList] = useState<TLabelAndValueData>(
    [],
  );
  const [objectType, setObjectType] = useState(null);

  useEffect(() => {
    if (open) {
      const preferredId = defaultDataspace?.getDataSourceInstanceId() ?? "tol_production";
      setDataSourceInstance(
        dataSourceInstanceList.some((item) => item.value === preferredId)
          ? preferredId
          : String(dataSourceInstanceList[0]?.value ?? ""),
      );
    } else {
      reset();
    }
  }, [open, defaultDataspace, allowedDataspaces]);

  // update the dataspace meta when the instance id changes
  useEffect(() => {
    if (dataSourceInstance) {
      setDataspace(allowedDataspaces?.find(
        (dataspace) => dataspace.getDataSourceInstanceId() === dataSourceInstance,
      ));
    } else {
      setDataspace(undefined);
    }
  }, [dataSourceInstance, allowedDataspaces]);

  useEffect(() => {
    if (dataspace) {
      setObjectTypesLoading(true);
      dataspace
        .attributeMetadata()
        .then((am) => {
          setObjectTypesList(
            Object.keys(am).map((type) => ({
              label: normaliseCaps(type),
              value: type,
            })),
          );
        })
        .catch((err) => {
          console.error("Error fetching attribute metadata:", err);
          PopUpMessage({
            type: "error",
            message: `Failed to fetch Dataspace '${normaliseCaps(dataSourceInstance)}'.
              Please refresh and try again.`,
          });
          setDataSourceInstance("");
          setDataspace(undefined);
          setObjectTypesList([]);
        })
        .finally(() => {
          setObjectTypesLoading(false);
        });
    } else {
      setObjectTypesList([]);
      setObjectType(null);
    }
  }, [dataspace]);

  const reset = () => {
    setObjectType(null);
  };

  const onAddZone = async () => {
    postAddBoardEntity(boardDataSource, view.id!, {
      object_type: objectType!,
      data_source_instance_id: dataSourceInstance!,
    })
      .then((res) => {
        if (!res.data) return;
        const zone = res.data;
        const v = defineBoardEntityInParent(
          BOARD_ENTITIES.ENTITIES.ZONE,
          zone,
          view,
        ) as IView;
        setView({ ...v });
        reset();
        setOpen(false);
      })
      .catch(() => {
        return;
      });
  };

  const ActionButtons = (
    <div>
      <Button
        {...BUTTONS.ADD}
        onClick={onAddZone}
        disabled={!objectType}
        testid="add-zone-button"
      />
      <Button {...BUTTONS.CANCEL} onClick={() => setOpen(false)} />
    </div>
  );

  return (
    <Modal
      open={open}
      size="xs"
      setOpen={setOpen}
      actionButton={ActionButtons}
      closeButton={false}
      overflow={false}
      data-testid="ZoneCreationModal"
    >
      <span className="tol-zone-modal-title">
        <h4>Add New Zone</h4>
        <Button
          {...BUTTONS.INITIATE_TOUR}
          onClick={() => processTour("addZone", ADD_ZONE_TOUR, null, true)}
        />
      </span>
      <p className="tol-zone-modal-labels">
        Select Dataspace <RequiredAsterisk />
      </p>
      <SingleSelect
        block
        data={dataSourceInstanceList}
        placeholder="Dataspace"
        value={dataSourceInstance}
        onChange={setDataSourceInstance}
        testid="dataspace-picker"
      />
      <br />
      <p className="tol-zone-modal-labels">
        Select Object Type <RequiredAsterisk />
      </p>
      <SingleSelect
        block
        data={objectTypesList}
        placeholder="Object Type"
        value={objectType || ""}
        onChange={setObjectType as any}
        disabled={!dataspace}
        loading={objectTypesLoading}
        testid={objectTypesLoading ? "object-type-picker-loading" : "object-type-picker"}
      />
    </Modal>
  );
}
