
It appears there's an issue with authentication when trying to push to your GitHub repository. The error "Permission denied (publickey)" indicates that your system is unable to authenticate with GitHub using SSH.

This is likely due to one of the following reasons:
1.  **Missing or Incorrect SSH Key:** You might not have an SSH key configured on this device, or the key is not correctly set up.
2.  **SSH Key Not Added to GitHub:** Your public SSH key might not be added to your GitHub account settings. GitHub needs this key to verify your identity.
3.  **Incorrect Repository Permissions:** The SSH key (or the GitHub account it's linked to) might not have write access to the `mhrfajle01/DopaControl.git` repository.

**To resolve this, please take the following steps:**

1.  **Check for Existing SSH Keys:**
    Open a terminal and run: `ls -al ~/.ssh`
    Look for files named `id_rsa.pub`, `id_ecdsa.pub`, or `id_ed25519.pub`. If you don't see any, you'll need to generate a new SSH key.

2.  **Generate a New SSH Key (if needed):**
    If you don't have an SSH key, you can generate one using:
    `ssh-keygen -t ed25519 -C "your_email@example.com"` (replace with your GitHub email)
    Follow the prompts, and you can press Enter to accept the default file location and an empty passphrase.

3.  **Add Your SSH Key to the ssh-agent:**
    Start the ssh-agent: `eval "$(ssh-agent -s)"`
    Add your SSH private key to the ssh-agent: `ssh-add ~/.ssh/id_ed25519` (or `id_rsa`, `id_ecdsa` if you generated a different type of key).

4.  **Add Your SSH Public Key to GitHub:**
    Copy your public key to your clipboard. For example, for an `ed25519` key:
    `cat ~/.ssh/id_ed25519.pub`
    Then, go to your GitHub account settings: **Settings > SSH and GPG keys > New SSH key**. Paste your copied public key there and give it a descriptive title.

5.  **Test Your SSH Connection:**
    Run: `ssh -T git@github.com`
    You should see a message like "Hi [username]! You've successfully authenticated, but GitHub does not provide shell access."

Once you have resolved the SSH key issue and ensured your key is correctly added to GitHub with appropriate repository access, please let me know, and I can attempt the `git push` again.