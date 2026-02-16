import React from 'react';

function UserProfile({ username }) {
  // VULNERABLE: Direct rendering of user input without sanitization
  return (
    <div className="user-profile">
      <h1>Welcome, {username}!</h1>
      <div dangerouslySetInnerHTML={{ __html: username }} />
    </div>
  );
}

export default UserProfile;
