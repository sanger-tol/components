/*
SPDX-FileCopyrightText: 2024 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { useEffect, useState } from "react";
import { NavDropdown } from "react-bootstrap";
import { Button, collectNavigationItems, TNavConfig, IUser, ProfileAvatar } from "..";

export interface PProfileDropdown {
  /**
   * Navigation configuration for profile dropdown
   */
  navigation?: TNavConfig;
  /**
   * The authenticated user information.
   */
  user: IUser;
  /**
   * Callback function to handle user logout.
   */
  onLogout: () => void;
}

/**
 * The ProfileDropdown component renders a profile dropdown menu in the navigation bar when a user is logged in.
 * It displays the user's initials and provides navigation items along with a logout option.
 */
export function ProfileDropdown(props: PProfileDropdown) {
  const { navigation, user, onLogout } = props;

  const [userName, setUserName] = useState<string>("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Displaying user's initials
  const getInitials = (name: string) => {
    const nameParts = name.split(" ");
    return nameParts.length >= 2
      ? `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase()
      : name.substring(0, 2)?.toUpperCase() || "";
  };

  const fetchOrcidProfile = async (orcidId: string) => {
    try {
      const response = await fetch(`https://pub.orcid.org/v3.0/${orcidId}`, {
        headers: { Accept: "application/json" },
      });
      const data = await response.json();
      const fullName = `${data.person.name["given-names"].value} ${data.person.name["family-name"].value}`;
      const photoUrl = data.person["photo"]?.url || null;

      setUserName(fullName);
      setPhotoUrl(photoUrl);
      sessionStorage.setItem("userName", fullName);
      sessionStorage.setItem("photoUrl", photoUrl || "");
    } catch (error) {
      console.error("Error fetching ORCID profile:", error);
      const storedName = sessionStorage.getItem("userName");
      const storedPhotoUrl = sessionStorage.getItem("photoUrl");
      setUserName(storedName || user.name || "");
      setPhotoUrl(storedPhotoUrl || null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const storedName = sessionStorage.getItem("userName");
    const storedPhotoUrl = sessionStorage.getItem("photoUrl");

    if (storedName && storedPhotoUrl !== null) {
      setUserName(storedName);
      setPhotoUrl(storedPhotoUrl || null);
      setLoading(false);
    } else {
      if (user?.oidc_id) {
        if (
          user.oidc_id.includes("/") ||
          (user.oidc_id.includes("-") && user.oidc_id.length === 19)
        ) {
          const orcidId = user.oidc_id.split("/").pop();
          fetchOrcidProfile(orcidId!);
        } else {
          setUserName(user.oidc_id.split("@").shift() || "");
        }
      } else {
        setUserName(user.name || "");
        setPhotoUrl(null);
        setLoading(false);
      }
    }
  }, [user]);

  const avatarContent = loading ? (
    <div className="initials-avatar">{getInitials(userName)}</div>
  ) : photoUrl ? (
    <img src={photoUrl} alt="Profile" className="profile-photo" />
  ) : (
    <div className="initials-avatar">{getInitials(userName)}</div>
  );

  const dropdownContents = (
    <div className="nav-dropdown-box">
      {collectNavigationItems(navigation)}
      <Button
        text="Logout"
        icon="right-from-bracket"
        type="error"
        wrapperClassName="tol-ml-sm tol-pt-xs"
        onClick={() => {
          sessionStorage.removeItem("userName");
          sessionStorage.removeItem("photoUrl");
          onLogout();
        }}
      />
    </div>
  );

  return (
    <NavDropdown
      data-testid="profile-dropdown"
      className="profile-dropdown"
      title={<ProfileAvatar children={avatarContent} />}
      placement="bottom-end"
    >
      {userName && (
        <div className="profile-container">
          <p>Signed in as</p>
          <div className="profile-details">
            <p className="user-name">{userName}</p>
          </div>
        </div>
      )}
      {dropdownContents}
    </NavDropdown>
  );
}
