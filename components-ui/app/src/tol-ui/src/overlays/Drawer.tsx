/*
SPDX-FileCopyrightText: 2024 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { Drawer as RSDrawer } from "rsuite";
import {
  AreYouSureModal,
  Button,
  BUTTONS,
  PButton,
  TDrawerPlacement,
} from "..";
import { ReactNode, useState } from "react";


export interface PDrawer {
  children?: ReactNode;
  open: boolean;
  setOpen: any;
  placement?: TDrawerPlacement;
  title: string;
  id?: string;
  className?: string;
  size?: string;
  backdrop?: boolean | "static";
  autoFocus?: boolean;
  enforceFocus?: boolean;
  showFooter?: boolean;
  closeButtonProps?: PButton;
  onSave?: () => void;
  onDiscard?: () => void;
  onClose?: () => void;
  hasPendingChanges?: boolean;
  actionButtons?: PButton[];
  onSaveTestId?: string;
}

export function Drawer(props: PDrawer) {
  const {
    children,
    open,
    setOpen,
    placement = "right",
    title,
    id,
    className,
    size,
    backdrop = true,
    autoFocus,
    enforceFocus,
    showFooter = true,
    closeButtonProps = BUTTONS.CLOSE,
    hasPendingChanges = false,
    actionButtons = [],
    onSaveTestId,
  } = props;
  const { Header, Body, Footer } = RSDrawer;
  const [openSaveModal, setOpenSaveModal] = useState<boolean>(false);

  const onSave = () => {
    setOpenSaveModal(false);
    setOpen(false);
    props.onSave && props.onSave();
  }

  const onDiscard = () => {
    setOpenSaveModal(false);
    setOpen(false);
    props.onDiscard && props.onDiscard();
  };

  const onClose = () => {
    if (hasPendingChanges) {
      setOpenSaveModal(true);
    } else {
      setOpen(false);
    }
    props.onClose && props.onClose();
  };

  return (
    <>
      <RSDrawer
        id={id}
        aria-labelledby={id ? `${id}-heading` : undefined}
        className={["tol-drawer", className].filter(Boolean).join(" ")}
        placement={placement}
        open={open}
        size={size}
        backdrop={backdrop}
        autoFocus={autoFocus}
        enforceFocus={enforceFocus}
        closeButton={false}
        onClose={onClose}
      >
        <Header>
          <h5 id={id ? `${id}-heading` : undefined} className="tol-drawer-title">
            {title}
          </h5>
          <Button {...closeButtonProps} onClick={onClose} />
        </Header>
        <Body>{children}</Body>
        {showFooter && <Footer>
          {onSave &&
            <Button
              {...BUTTONS.SAVE}
              disabled={!hasPendingChanges}
              onClick={onSave}
              testid={onSaveTestId}
            />
          }
          {onDiscard &&
            <Button
              {...BUTTONS.DISCARD}
              disabled={!hasPendingChanges}
              onClick={onDiscard}
            />
          }
          {actionButtons && actionButtons.map((btn, index) => (
            <Button
              key={index}
              {...btn}
            />
          ))}
        </Footer>}
      </RSDrawer>
      <AreYouSureModal
        open={openSaveModal}
        setOpen={setOpenSaveModal}
        onSave={onSave}
        onDiscard={onDiscard}
      />
    </>
  );
}
