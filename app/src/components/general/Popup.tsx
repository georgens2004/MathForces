import * as React from 'react';

export default function Popup({ popupType="error", text }): React.JSX.Element {
    if (text == null || text == "") {
        return;
    }

    let className = "popup";
    if (popupType == "warning") className += " popup-warning"
    else if (popupType == "error") className += " popup-error"

    return (
        <div className={className}>
            <p>{text}</p>
        </div>
    );
};
