
import styles from "@/styles/zoom.module.css";

const DotSpinLoader = () => {
    return (
        <div class={styles.dotSpinner}>
            <div class={styles.dotSpinner__dot}></div>
            <div class={styles.dotSpinner__dot}></div>
            <div class={styles.dotSpinner__dot}></div>
            <div class={styles.dotSpinner__dot}></div>
            <div class={styles.dotSpinner__dot}></div>
            <div class={styles.dotSpinner__dot}></div>
            <div class={styles.dotSpinner__dot}></div>
            <div class={styles.dotSpinner__dot}></div>
        </div>
    );
}

export default DotSpinLoader;