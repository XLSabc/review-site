// 10　删除一个数，找不到怎么办
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
bool eraseFirst(int a[],int &n,int key){
    int k=0;
    while(k<n && a[k]!=key) ++k;
    if(k==n) return false;
    for(int j=k;j+1<n;++j)
        a[j]=a[j+1];
    --n;
    return true;
}
int main(){
    int a[]={2,4,4,9},n=4;
    eraseFirst(a,n,4);
    for(int i=0;i<n;++i) cout<<a[i]<<" ";
    cout<<eraseFirst(a,n,5)<<" "<<n;
    return 0;
}
