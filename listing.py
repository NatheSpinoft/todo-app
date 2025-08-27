import os

# Path to your todo-app folder
todo_app_path = r"D:\Coding Projects\todo-app"

# Maximum items per folder
MAX_ITEMS = 20

def list_folder_limited(path, max_items=20, prefix=""):
    try:
        items = os.listdir(path)
    except (FileNotFoundError, PermissionError):
        print(f"{prefix}Cannot access: {path}")
        return

    count = 0
    for item in items:
        if count >= max_items:
            remaining = len(items) - max_items
            if remaining > 0:
                print(f"{prefix}...and {remaining} more items not displayed")
            break

        full_path = os.path.join(path, item)
        if os.path.isdir(full_path):
            print(f"{prefix}[DIR]  {item}")
            # Recursive call for subfolders
            list_folder_limited(full_path, max_items, prefix + "    ")
        else:
            print(f"{prefix}[FILE] {item}")
        count += 1

if __name__ == "__main__":
    # Only look in backend and frontend
    for folder in ["backend", "frontend"]:
        folder_path = os.path.join(todo_app_path, folder)
        print(f"\nListing {folder_path} (up to {MAX_ITEMS} items per folder):\n")
        list_folder_limited(folder_path, MAX_ITEMS)
