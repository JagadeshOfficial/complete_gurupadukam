const fs = require('fs');
const path = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/server.js';
let content = fs.readFileSync(path, 'utf8');

// Normalize line endings to LF for consistent matching
content = content.replace(/\r\n/g, '\n');

let count = 0;

function safeReplace(target, replacement, label) {
  // Normalize target and replacement to LF
  const targetLF = target.replace(/\r\n/g, '\n');
  const replacementLF = replacement.replace(/\r\n/g, '\n');
  
  if (content.includes(targetLF)) {
    content = content.replace(targetLF, replacementLF);
    console.log(`[Success] Injected: ${label}`);
    count++;
  } else {
    console.warn(`[Warning] Target not found for: ${label}`);
  }
}

// 1. apply-purohit
safeReplace(
  "res.json({ message: 'Your Acharya application has been submitted successfully for verification! ✦' });",
  "invalidatePurohitsCache();\n    res.json({ message: 'Your Acharya application has been submitted successfully for verification! ✦' });",
  "apply-purohit"
);

// 2. block user
safeReplace(
  "res.json({ message: `User account successfully ${isBlocked ? 'suspended' : 'activated'}.` });",
  "invalidatePurohitsCache();\n    invalidateClassesCache();\n    res.json({ message: `User account successfully ${isBlocked ? 'suspended' : 'activated'}.` });",
  "block user"
);

// 3. delete user
safeReplace(
  "res.json({ message: 'Registration request successfully declined and user records removed.' });",
  "invalidatePurohitsCache();\n    invalidateClassesCache();\n    res.json({ message: 'Registration request successfully declined and user records removed.' });",
  "delete user"
);

// 4. role update
safeReplace(
  "res.json({ message: 'User role and location updated successfully.', role, location: assignedLocation });",
  "invalidatePurohitsCache();\n    invalidateClassesCache();\n    res.json({ message: 'User role and location updated successfully.', role, location: assignedLocation });",
  "role update"
);

// 5. create class
const createClassTarget = `    res.status(201).json({ 
      message: req.user.role === 'super_admin' 
        ? 'Gurukulam class batch added successfully.' 
        : 'Training session request submitted successfully! Pending Super-Admin approval. ✦', 
      classId 
    });`;
const createClassReplacement = `    invalidateClassesCache();
    res.status(201).json({ 
      message: req.user.role === 'super_admin' 
        ? 'Gurukulam class batch added successfully.' 
        : 'Training session request submitted successfully! Pending Super-Admin approval. ✦', 
      classId 
    });`;
safeReplace(createClassTarget, createClassReplacement, "create class");

// 6. approve class
safeReplace(
  "res.json({ message: 'Proposed sessional cohort approved and live on the calendar successfully! ✦' });",
  "invalidateClassesCache();\n    res.json({ message: 'Proposed sessional cohort approved and live on the calendar successfully! ✦' });",
  "approve class"
);

// 7. reject class
safeReplace(
  "res.json({ message: 'Proposed sessional cohort rejected and deleted successfully.' });",
  "invalidateClassesCache();\n    res.json({ message: 'Proposed sessional cohort rejected and deleted successfully.' });",
  "reject class"
);

// 8. unapprove class
safeReplace(
  "res.json({ message: 'Session successfully unapproved and moved back to pending queue. ✦' });",
  "invalidateClassesCache();\n    res.json({ message: 'Session successfully unapproved and moved back to pending queue. ✦' });",
  "unapprove class"
);

// 9. update class
const updateClassTarget = `    res.json({
      message: (req.user.role === 'super_admin' || req.user.role === 'admin')
        ? 'Gurukulam class details scheduled and updated successfully.'
        : 'Class modifications submitted successfully! Pending admin or super-admin confirmation. ✦',
      status: newStatus
    });`;
const updateClassReplacement = `    invalidateClassesCache();
    res.json({
      message: (req.user.role === 'super_admin' || req.user.role === 'admin')
        ? 'Gurukulam class details scheduled and updated successfully.'
        : 'Class modifications submitted successfully! Pending admin or super-admin confirmation. ✦',
      status: newStatus
    });`;
safeReplace(updateClassTarget, updateClassReplacement, "update class");

// 10. delete class
safeReplace(
  "res.json({ message: 'Class cohort successfully deleted.' });",
  "invalidateClassesCache();\n    res.json({ message: 'Class cohort successfully deleted.' });",
  "delete class"
);

// 11. update purohit profile
safeReplace(
  "res.json({ success: true, message: '✦ Profile modified successfully! ✦' });",
  "invalidatePurohitsCache();\n    res.json({ success: true, message: '✦ Profile modified successfully! ✦' });",
  "update purohit profile"
);

// 12. create purohit directly
safeReplace(
  "return res.status(201).json({ message: 'Purohit created successfully.', purohit: details });",
  "invalidatePurohitsCache();\n      return res.status(201).json({ message: 'Purohit created successfully.', purohit: details });",
  "create purohit directly"
);

// 13. book purohit
const bookPurohitTarget = `    res.status(201).json({ 
      message: 'Purohit booking requested! Awaiting Acharya confirmation.', 
      bookingId
    });`;
const bookPurohitReplacement = `    invalidatePurohitsCache();
    res.status(201).json({ 
      message: 'Purohit booking requested! Awaiting Acharya confirmation.', 
      bookingId
    });`;
safeReplace(bookPurohitTarget, bookPurohitReplacement, "book purohit");

// 14. review purohit
safeReplace(
  "res.status(201).json({ message: '✦ Review logged successfully! Thank you for the feedback. ✦', reviewId });",
  "invalidatePurohitsCache();\n    res.status(201).json({ message: '✦ Review logged successfully! Thank you for the feedback. ✦', reviewId });",
  "review purohit"
);

// Convert line endings back to Windows CRLF for consistency with the rest of the codebase
const finalContent = content.replace(/\n/g, '\r\n');
fs.writeFileSync(path, finalContent, 'utf8');
console.log(`Injected total ${count} cache invalidations successfully!`);
